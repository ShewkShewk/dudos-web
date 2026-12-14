"use server"

import { revalidatePath } from "next/cache"
import { DeleteTournament, ImportTournament, SyncTournamentStudentDistrictIds } from "@/app/lib/client";
import { requireSession } from "@/app/session";

export async function importTournamentAction(tournamentId: number) {
	await requireSession()
	await ImportTournament(tournamentId)
	revalidatePath("/tournaments")
}

export async function deleteTournamentAction(tournamentId: number) {
	await requireSession()
	await DeleteTournament(tournamentId)
	revalidatePath("/tournaments")
}

export type SyncDistrictIdsResult =
	| { ok: true }
	| { ok: false, reason: "tabroom" | "notFound" | "failed" }

// Returns the outcome rather than throwing: Next.js hides server action error messages in production,
// so the page couldn't otherwise tell a Tabroom login failure apart from anything else.
export async function syncTournamentDistrictIdsAction(tournamentId: number, force: boolean): Promise<SyncDistrictIdsResult> {
	await requireSession()
	try {
		await SyncTournamentStudentDistrictIds(tournamentId, force)
		return {ok: true}
	} catch (error) {
		console.error(`District id sync failed for tournament ${tournamentId}`, error)
		const status = (error as { response?: { status?: number } }).response?.status
		if (status == 502) {
			return {ok: false, reason: "tabroom"}
		}
		if (status == 404) {
			return {ok: false, reason: "notFound"}
		}
		return {ok: false, reason: "failed"}
	}
}
