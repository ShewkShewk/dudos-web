"use client"

import React, {
	createContext, useCallback,
	useContext, useEffect,
	useState,
} from "react";
import { Tournament } from "@/app/lib/domain";
import { deleteTournamentAction, importTournamentAction } from "@/app/tournaments/actions";
import { toast } from "sonner";

type SharedTournamentsContextValue = {
	tournaments: Tournament[]
	refreshTournaments: () => Promise<void>
	importTournament: (id: number) => Promise<void>
	deleteTournament: (id: number) => Promise<void>
	loading: boolean
	// The tournament picked in the tournament tools. Kept here so it survives switching tools.
	// Null until one is picked, or once it is deleted or no longer loaded.
	chosenTournament: Tournament | null
	chooseTournament: (tournament: Tournament | null) => void
}

const SharedTournamentContext = createContext<SharedTournamentsContextValue | null>(null)

export function TournamentsDataProvider({children}: { children: React.ReactNode }) {
	const [tournaments, setTournaments] = useState<Tournament[]>([])
	const [loading, setLoading] = useState(true)
	const [chosenTournamentId, setChosenTournamentId] = useState<number | null>(null)
	// Looked up by id, so the chosen tournament picks up a new updatedTime after a refresh.
	const chosenTournament = tournaments.find(t => t.id == chosenTournamentId && t.loaded) ?? null
	const chooseTournament = useCallback((tournament: Tournament | null) => {
		setChosenTournamentId(tournament?.id ?? null)
	}, [])

	const refreshTournaments = useCallback(async () => {
		setLoading(true)
		const response = await fetch("/api/tournaments")
		if (!response.ok) {
			throw new Error("Failed to fetch tournaments")
		}
		setTournaments(await response.json() as Tournament[])
		setLoading(false)
	}, [])

	const importTournament = useCallback(async (tournamentId: number) => {
		toast.info("Importing Tournament", {position: "top-center"})
		setLoading(true)
		await importTournamentAction(tournamentId)
		await refreshTournaments()
		setLoading(false)
		toast.success("Tournament Loaded", {position: "top-center"})
	}, [refreshTournaments])

	const deleteTournament = useCallback(async (tournamentId: number) => {
		toast.info("Deleting Tournament", {position: "top-center"})
		setLoading(true)
		await deleteTournamentAction(tournamentId)
		await refreshTournaments()
		setLoading(false)
		toast.success("Tournament Deleted", {position: "top-center"})
	}, [refreshTournaments])

	useEffect(() => {
		refreshTournaments()
	}, [refreshTournaments])

	return (
		<SharedTournamentContext.Provider
			value={{
				tournaments, refreshTournaments, loading, importTournament, deleteTournament,
				chosenTournament, chooseTournament,
			}}>
			{children}
		</SharedTournamentContext.Provider>
	)
}

export function useSharedTournaments() {
	const context = useContext(SharedTournamentContext)
	if (!context) {
		throw new Error("useSharedTournaments must be used within a SharedTournamentsProvider")
	}
	return context
}
