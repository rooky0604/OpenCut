import { Logout05Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "./ui/button";

/** Clears the rooky-tv access session (route handler, full page navigation). */
export const LOGOUT_URL = "/access/logout";

export function LogoutButton({ className }: { className?: string }) {
	return (
		<Button asChild variant="outline" className={className}>
			<a href={LOGOUT_URL} title="Se déconnecter">
				<HugeiconsIcon icon={Logout05Icon} className="size-4" />
				<span>Déconnexion</span>
			</a>
		</Button>
	);
}
