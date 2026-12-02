import { type NextRequest, NextResponse } from "next/server";
import {
	ACCESS_COOKIE,
	getDiscordConfig,
	isValidSessionToken,
} from "@/access/session";

/**
 * Site-wide access gate: Discord login restricted to members of a guild
 * (optionally with given roles). Disabled when Discord env vars are not set.
 */
export function proxy(request: NextRequest) {
	if (!getDiscordConfig()) return NextResponse.next();

	if (isValidSessionToken(request.cookies.get(ACCESS_COOKIE)?.value)) {
		return NextResponse.next();
	}

	if (request.nextUrl.pathname.startsWith("/api/")) {
		return new NextResponse("Unauthorized", { status: 401 });
	}

	const loginUrl = new URL("/access", request.url);
	loginUrl.search = new URLSearchParams({
		next: request.nextUrl.pathname + request.nextUrl.search,
	}).toString();
	return NextResponse.redirect(loginUrl);
}

export const config = {
	// Everything except the login pages, the health check and static assets
	matcher: [
		"/((?!access(?:/|$)|api/health$|_next/static|_next/image|favicon|logos/).*)",
	],
};
