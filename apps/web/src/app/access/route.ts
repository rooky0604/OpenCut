import { type NextRequest, NextResponse } from "next/server";
import {
	ACCESS_COOKIE,
	getAccessConfig,
	isValidSessionToken,
	sanitizeNextPath,
	getSiteUrl,
} from "@/access/session";
import { renderAccessPage } from "@/access/page";

export function GET(request: NextRequest) {
	const next = sanitizeNextPath(request.nextUrl.searchParams.get("next"));
	if (!getAccessConfig()) {
		return renderAccessPage({
			title: "Connexion indisponible",
			message:
				"La connexion n'est pas encore configurée sur ce serveur (variable ROOKY_API_KEY manquante).",
			isError: true,
			status: 503,
		});
	}
	if (isValidSessionToken(request.cookies.get(ACCESS_COOKIE)?.value)) {
		return NextResponse.redirect(new URL(next, getSiteUrl()));
	}
	return renderAccessPage({
		title: "Connexion",
		message: "Connecte-toi avec ton compte Discord pour continuer.",
		buttonHref: `/access/login?next=${encodeURIComponent(next)}`,
	});
}
