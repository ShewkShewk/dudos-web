"use server"

import { revalidatePath } from "next/cache"
import { SyncSchoolStudentDistrictIds } from "@/app/lib/client";
import { requireSession } from "@/app/session";

export type SyncSchoolDistrictIdsResult =
	| { ok: true }
	| { ok: false, reason: "notFound" | "accessDenied" | "tabroom" | "failed" }

// Returns the outcome rather than throwing: Next.js hides server action error messages in production,
// so the page couldn't otherwise say why a sync failed.
export async function syncSchoolDistrictIdsAction(schoolId: number, force: boolean): Promise<SyncSchoolDistrictIdsResult> {
	await requireSession()
	// Types aren't enforced on what the browser sends, and the id goes into the backend URL.
	if (!Number.isInteger(schoolId) || typeof force != "boolean") {
		return {ok: false, reason: "failed"}
	}
	try {
		await SyncSchoolStudentDistrictIds(schoolId, force)
		return {ok: true}
	} catch (error) {
		console.error(`District id sync failed for school ${schoolId}`, error)
		const response = (error as { response?: { status?: number, data?: unknown } }).response
		// The plain-text body tells apart the cases that share a status.
		const message = String(response?.data ?? "")
		if (response?.status == 404 && message.includes("school not found")) {
			return {ok: false, reason: "notFound"}
		}
		if (response?.status == 502) {
			return {ok: false, reason: message.includes("denied access") ? "accessDenied" : "tabroom"}
		}
		return {ok: false, reason: "failed"}
	} finally {
		// A sync that stops early still saves the ids it had fetched.
		revalidatePath(`/schools/${schoolId}`)
	}
}
