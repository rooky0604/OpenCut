import { type NextRequest, NextResponse } from "next/server";
import {
	ACCESS_COOKIE,
	REAUTH_COOKIE,
	SESSION_TTL_SECONDS,
	STATE_COOKIE,
	createSessionToken,
	getAccessConfig,
	getSiteUrl,
	sanitizeNextPath,
	verifySsoToken,
} from "@/access/session";
import { renderAccessPage } from "@/access/page";

export function GET(request: NextRequest) {
	if (!getAccessConfig()) {
		return NextResponse.redirect(new URL("/access", getSiteUrl()));
	}

	const [expectedState = "", rawNext] = (
		request.cookies.get(STATE_COOKIE)?.value ?? ""
	).split("|");
	const claims = verifySsoToken(
		request.nextUrl.searchParams.get("token") ?? "",
		expectedState,
	);
	if (!claims) {
		return renderAccessPage({
			title: "Accès refusé",
			message: "Connexion refusée ou expirée : reclique sur « Se connecter ».",
			isError: true,
			buttonHref: `/access/login?next=${encodeURIComponent(sanitizeNextPath(rawNext))}`,
			buttonLabel: "Réessayer",
			status: 400,
		});
	}

	const response = NextResponse.redirect(
		new URL(sanitizeNextPath(rawNext), getSiteUrl()),
	);
	response.cookies.set(ACCESS_COOKIE, createSessionToken(claims.u), {
		httpOnly: true,
		secure: getSiteUrl().startsWith("https://"),
		sameSite: "lax",
		path: "/",
		maxAge: SESSION_TTL_SECONDS,
	});
	response.cookies.delete({ name: STATE_COOKIE, path: "/access" });
	response.cookies.delete({ name: REAUTH_COOKIE, path: "/access" });
	return response;
}
