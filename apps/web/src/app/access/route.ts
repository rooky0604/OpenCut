import { type NextRequest, NextResponse } from "next/server";
import {
	ACCESS_COOKIE,
	getDiscordConfig,
	isValidSessionToken,
	sanitizeNextPath,
	getSiteUrl,
} from "@/access/session";
import { renderAccessPage } from "@/access/page";

export function GET(request: NextRequest) {
	const next = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
	if (
		!getDiscordConfig() ||
		isValidSessionToken(request.cookies.get(ACCESS_COOKIE)?.value)
	) {
		return NextResponse.redirect(new URL(next, getSiteUrl()));
	}
	return renderAccessPage({
		title: "Connexion",
		message: "Connecte-toi avec ton compte Discord pour continuer.",
		buttonHref: `/access/login?next=${encodeURIComponent(next)}`,
	});
}
