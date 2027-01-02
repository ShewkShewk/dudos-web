"use server"

import { revalidatePath } from "next/cache"
import { DeleteTournament, ImportTournament, StartSection, SyncTournamentStudentDistrictIds } from "@/app/lib/client";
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

export type StartSectionResult =
	| { ok: true }
	| { ok: false, reason: "tabroom" | "notFound" | "judges" | "failed" }

// Returns the outcome rather than throwing, for the same reason as syncTournamentDistrictIdsAction.
export async function startSectionAction(sectionId: number): Promise<StartSectionResult> {
	await requireSession()
	try {
		await StartSection(sectionId)
		return {ok: true}
	} catch (error) {
		console.error(`Start failed for section ${sectionId}`, error)
		const status = (error as { response?: { status?: number } }).response?.status
		if (status == 502) {
			return {ok: false, reason: "tabroom"}
		}
		if (status == 404) {
			return {ok: false, reason: "notFound"}
		}
		if (status == 409) {
			return {ok: false, reason: "judges"}
		}
		return {ok: false, reason: "failed"}
	}
}
