import { type NextRequest, NextResponse } from "next/server";
import {
	ACCESS_COOKIE,
	getAccessConfig,
	getSiteUrl,
	isValidSessionToken,
} from "@/access/session";

/**
 * Site-wide access gate. Fail-closed: nothing but the login page is reachable
 * without a valid session, even when the access configuration is missing.
 */
export function proxy(request: NextRequest) {
	if (getAccessConfig() && isValidSessionToken(request.cookies.get(ACCESS_COOKIE)?.value)) {
		return NextResponse.next();
	}

	if (request.nextUrl.pathname.startsWith("/api/")) {
		return new NextResponse("Unauthorized", { status: 401 });
	}

	const loginUrl = new URL("/access", getSiteUrl());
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
