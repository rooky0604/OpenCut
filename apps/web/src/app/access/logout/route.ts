import { NextResponse } from "next/server";
import { ACCESS_COOKIE, getSiteUrl } from "@/access/session";

export function GET() {
	const response = NextResponse.redirect(new URL("/access", getSiteUrl()));
	response.cookies.delete({ name: ACCESS_COOKIE, path: "/" });
	return response;
}
