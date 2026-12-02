import { type NextRequest, NextResponse } from "next/server";
import {
	ACCESS_COOKIE,
	SESSION_TTL_SECONDS,
	STATE_COOKIE,
	createSessionToken,
	getDiscordConfig,
	sanitizeNextPath,
	getSiteUrl,
} from "@/access/session";
import { renderAccessPage } from "@/access/page";

function deny(message: string, status = 403) {
	return renderAccessPage({
		title: "Accès refusé",
		message,
		isError: true,
		buttonHref: "/access/login",
		buttonLabel: "Réessayer avec Discord",
		status,
	});
}

/** Ask bot.rooky.fr whether this Discord user is moderator or higher. */
async function checkWithBotSite(
	config: NonNullable<ReturnType<typeof getDiscordConfig>>,
	userId: string,
): Promise<boolean | null> {
	try {
		const response = await fetch(`${config.apiUrl}/api/v1/access`, {
			method: "POST",
			headers: {
				"content-type": "application/json",
				authorization: `Bearer ${config.apiKey}`,
			},
			body: JSON.stringify({ userId, minRole: config.minRole }),
			signal: AbortSignal.timeout(10000),
		});
		if (!response.ok) return null;
		const data = (await response.json()) as { allowed?: boolean };
		return data.allowed === true;
	} catch {
		return null;
	}
}

export async function GET(request: NextRequest) {
	const config = getDiscordConfig();
	if (!config) return NextResponse.redirect(new URL("/", getSiteUrl()));

	const code = request.nextUrl.searchParams.get("code");
	const state = request.nextUrl.searchParams.get("state");
	const [expectedState, rawNext] = (
		request.cookies.get(STATE_COOKIE)?.value ?? ""
	).split("|");

	if (!code || !state || !expectedState || state !== expectedState) {
		return deny("Session de connexion invalide ou expirée.", 400);
	}

	const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
		method: "POST",
		headers: { "content-type": "application/x-www-form-urlencoded" },
		body: new URLSearchParams({
			client_id: config.clientId,
			client_secret: config.clientSecret,
			grant_type: "authorization_code",
			code,
			redirect_uri: config.redirectUri,
		}),
	});
	if (!tokenResponse.ok) return deny("Échec de la connexion Discord.", 502);
	const { access_token: accessToken } = (await tokenResponse.json()) as {
		access_token: string;
	};

	const userResponse = await fetch("https://discord.com/api/users/@me", {
		headers: { authorization: `Bearer ${accessToken}` },
	});
	if (!userResponse.ok) return deny("Impossible de lire ton compte Discord.", 502);
	const { id: userId } = (await userResponse.json()) as { id: string };

	if (!config.ownerIds.includes(userId)) {
		const allowed = await checkWithBotSite(config, userId);
		if (allowed === null) {
			return deny("bot.rooky.fr ne répond pas, réessaie dans un instant.", 503);
		}
		if (!allowed) {
			return deny("Accès réservé aux modérateurs (ou plus) de rooky-tv.");
		}
	}

	const response = NextResponse.redirect(
		new URL(sanitizeNextPath(rawNext), config.redirectUri),
	);
	response.cookies.set(ACCESS_COOKIE, createSessionToken(userId), {
		httpOnly: true,
		secure: config.redirectUri.startsWith("https://"),
		sameSite: "lax",
		path: "/",
		maxAge: SESSION_TTL_SECONDS,
	});
	response.cookies.delete({ name: STATE_COOKIE, path: "/access" });
	return response;
}
