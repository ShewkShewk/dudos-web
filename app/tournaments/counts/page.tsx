"use client"

import { TournamentTool } from "@/app/tournaments/tournament-tool";
import { CountsByEventsTable } from "@/app/tournaments/counts/event-counts";

export default function Page() {
	return (
		<TournamentTool>
			{(tournament, refreshKey) => <CountsByEventsTable tournament={tournament} refreshKey={refreshKey}/>}
		</TournamentTool>
	)
}
