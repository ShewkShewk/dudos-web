"use client"

import React, { useState } from "react";
import { Tournament } from "@/app/lib/domain";
import { useSharedTournaments } from "@/app/tournaments/TournamentsDataProvider";
import { TournamentPicker } from "@/app/tournaments/tournament-picker";
import { Button } from "@/components/ui/button";

interface TournamentToolProps {
	// Renders the tool for the chosen tournament. refreshKey goes up after every Refresh; put it in
	// the dependencies of the effect that fetches the tool's data so the tool re-fetches.
	children: (tournament: Tournament, refreshKey: number) => React.ReactNode
}

// Shared shell for the tournament tools: picks a loaded tournament (remembered across tools by
// TournamentsDataProvider) and shows its Last Updated time with a Refresh button that re-imports it.
export function TournamentTool({children}: TournamentToolProps) {
	const {tournaments, chosenTournament, chooseTournament, importTournament} = useSharedTournaments()
	const [refreshKey, setRefreshKey] = useState(0)
	const [refreshing, setRefreshing] = useState(false)

	const refresh = async (tournament: Tournament) => {
		setRefreshing(true)
		try {
			await importTournament(tournament.id)
			setRefreshKey(key => key + 1)
		} finally {
			setRefreshing(false)
		}
	}

	return (
		<div>
			<TournamentPicker tournaments={tournaments.filter(tournament => tournament.loaded)}
			                  value={chosenTournament}
			                  tournamentSetter={chooseTournament}/>
			{
				chosenTournament == null ?
					<h2 className="mt-4 text-center text-2xl font-semibold">☝️Please choose a tournament☝️</h2> :
					<>
						<div className="flex mt-1 ml-1 mr-1">
							<h2 className="flex text-center items-center justify-center bg-blue-400 w-9/10 rounded-l-lg font-bold">
								Last Updated: {formatCentralTime(chosenTournament.updatedTime)}
							</h2>
							<Button
								className="w-1/10 bg-green-300 rounded-none rounded-r-lg border-0 text-black cursor-pointer"
								disabled={refreshing}
								onClick={() => refresh(chosenTournament)}>
								Refresh
							</Button>
						</div>
						{/* Keyed by tournament so a tool's state resets when another tournament is picked. */}
						<React.Fragment key={chosenTournament.id}>
							{children(chosenTournament, refreshKey)}
						</React.Fragment>
					</>
			}
		</div>
	)
}

// Tournament.updatedTime is stored as UTC ("2026-09-26T13:18:09"); show it in Central
// like the backend's updateTime fields ("2026-09-26 8:18AM").
function formatCentralTime(utcTime: string) {
	const date = new Date(`${utcTime}Z`)
	if (!utcTime || isNaN(date.getTime())) {
		return "Unknown"
	}
	const parts = Object.fromEntries(
		new Intl.DateTimeFormat("en-US", {
			timeZone: "America/Chicago",
			year: "numeric", month: "2-digit", day: "2-digit",
			hour: "numeric", minute: "2-digit", hour12: true,
		}).formatToParts(date).map(part => [part.type, part.value])
	)
	return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}${parts.dayPeriod}`
}
