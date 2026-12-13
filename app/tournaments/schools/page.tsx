"use client"

import { TournamentTool } from "@/app/tournaments/tournament-tool";
import { SchoolCheckInsTable } from "@/app/tournaments/schools/school-check-ins";

export default function Page() {
	return (
		<TournamentTool>
			{(tournament, refreshKey) => <SchoolCheckInsTable tournament={tournament} refreshKey={refreshKey}/>}
		</TournamentTool>
	)
}
