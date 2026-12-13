"use client"

import { TournamentTool } from "@/app/tournaments/tournament-tool";
import { TournamentPairingsTable } from "@/app/tournaments/pairings/tournament-pairings";

interface PairingsViewProps {
	userEmail: string
}

export function PairingsView({userEmail}: PairingsViewProps) {
	return (
		<TournamentTool>
			{(tournament, refreshKey) =>
				<TournamentPairingsTable tournament={tournament} refreshKey={refreshKey} userEmail={userEmail}/>}
		</TournamentTool>
	)
}
