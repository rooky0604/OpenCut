import { randomBytes } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import {
	STATE_COOKIE,
	getAccessConfig,
	getSiteUrl,
	sanitizeNextPath,
} from "@/access/session";

export function GET(request: NextRequest) {
	const config = getAccessConfig();
	if (!config) return NextResponse.redirect(new URL("/access", getSiteUrl()));

	const next = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
	const state = randomBytes(18).toString("base64url");

	const ssoUrl = new URL("/sso", config.rookyUrl);
	ssoUrl.searchParams.set("app", config.appName);
	ssoUrl.searchParams.set("state", state);

	const response = NextResponse.redirect(ssoUrl);
	response.cookies.set(STATE_COOKIE, `${state}|${next}`, {
		httpOnly: true,
		secure: getSiteUrl().startsWith("https://"),
		sameSite: "lax",
		path: "/access",
		maxAge: 600,
	});
	return response;
}
