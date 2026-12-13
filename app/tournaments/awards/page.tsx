"use client"

import { TournamentTool } from "@/app/tournaments/tournament-tool";
import { AwardEventsTable } from "@/app/tournaments/awards/award-events";

export default function Page() {
	return (
		<TournamentTool>
			{(tournament, refreshKey) => <AwardEventsTable tournament={tournament} refreshKey={refreshKey}/>}
		</TournamentTool>
	)
}
