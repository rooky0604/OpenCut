import { NextResponse } from "next/server";
import { ACCESS_COOKIE, REAUTH_COOKIE, getSiteUrl } from "@/access/session";

export function GET() {
	const response = NextResponse.redirect(new URL("/access", getSiteUrl()));
	response.cookies.delete({ name: ACCESS_COOKIE, path: "/" });
	// Next sign-in must go through Discord again, not reuse the bot.rooky.fr session.
	response.cookies.set(REAUTH_COOKIE, "1", {
		httpOnly: true,
		secure: getSiteUrl().startsWith("https://"),
		sameSite: "lax",
		path: "/access",
		maxAge: 60 * 60 * 24 * 30,
	});
	return response;
}
