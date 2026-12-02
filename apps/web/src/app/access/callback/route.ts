import { type NextRequest, NextResponse } from "next/server";
import {
	ACCESS_COOKIE,
	SESSION_TTL_SECONDS,
	STATE_COOKIE,
	createSessionToken,
	getDiscordConfig,
	sanitizeNextPath,
} from "@/access/session";

function deny(message: string, status = 403) {
	const html = `<!doctype html><meta charset="utf-8"><title>Accès refusé</title>
<body style="font-family:system-ui;background:#111;color:#eee;display:grid;place-items:center;height:100vh;margin:0">
<div style="text-align:center"><h1>Accès refusé</h1><p>${message}</p>
<p><a style="color:#8ab4ff" href="/access/login">Réessayer</a></p></div></body>`;
	return new NextResponse(html, {
		status,
		headers: { "content-type": "text/html; charset=utf-8" },
	});
}

const ADMINISTRATOR = BigInt(0x8);

/** Server owner and members with the Administrator permission always get in. */
async function isOwnerOrAdmin(accessToken: string, guildId: string) {
	const response = await fetch("https://discord.com/api/users/@me/guilds", {
		headers: { authorization: `Bearer ${accessToken}` },
	});
	if (!response.ok) return false;
	const guilds = (await response.json()) as Array<{
		id: string;
		owner?: boolean;
		permissions?: string;
	}>;
	const guild = guilds.find((g) => g.id === guildId);
	if (!guild) return false;
	return (
		guild.owner === true ||
		(BigInt(guild.permissions ?? "0") & ADMINISTRATOR) === ADMINISTRATOR
	);
}

export async function GET(request: NextRequest) {
	const config = getDiscordConfig();
	if (!config) return NextResponse.redirect(new URL("/", request.url));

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

	const memberResponse = await fetch(
		`https://discord.com/api/users/@me/guilds/${config.guildId}/member`,
		{ headers: { authorization: `Bearer ${accessToken}` } },
	);
	if (memberResponse.status === 404) {
		return deny("Tu dois être membre du serveur Discord.");
	}
	if (!memberResponse.ok) return deny("Impossible de vérifier ton accès.", 502);

	const member = (await memberResponse.json()) as {
		user?: { id: string };
		roles: string[];
	};
	if (
		config.roleIds.length > 0 &&
		!member.roles.some((role) => config.roleIds.includes(role)) &&
		!(await isOwnerOrAdmin(accessToken, config.guildId))
	) {
		return deny("Tu n'as pas le rôle requis sur le serveur Discord.");
	}

	const response = NextResponse.redirect(
		new URL(sanitizeNextPath(rawNext), config.redirectUri),
	);
	response.cookies.set(
		ACCESS_COOKIE,
		createSessionToken(member.user?.id ?? "unknown"),
		{
			httpOnly: true,
			secure: config.redirectUri.startsWith("https://"),
			sameSite: "lax",
			path: "/",
			maxAge: SESSION_TTL_SECONDS,
		},
	);
	response.cookies.delete({ name: STATE_COOKIE, path: "/access" });
	return response;
}
