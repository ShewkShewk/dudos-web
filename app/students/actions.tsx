"use server"

import { revalidatePath } from "next/cache"
import { PatchStudentMetadata, SyncStudentDistrictId } from "@/app/lib/client";
import { requireSession } from "@/app/session";

// Only ever changes bear_given, so the browser can't use it to edit other metadata.
export async function setBearGivenAction(studentId: number, given: boolean) {
	await requireSession()
	// Types aren't enforced on what the browser sends, and the id goes into the backend URL.
	if (!Number.isInteger(studentId) || typeof given != "boolean") {
		throw new Error("Invalid bear request")
	}
	await PatchStudentMetadata(studentId, {bear_given: given})
	revalidatePath(`/students/${studentId}`)
}

export type SyncDistrictIdResult =
	| { ok: true, districtId: string }
	| { ok: false, reason: "noDistrictId" | "notFound" | "accessDenied" | "tabroom" | "failed" }

// Returns the outcome rather than throwing: Next.js hides server action error messages in production,
// so the page couldn't otherwise say why a sync failed.
export async function syncStudentDistrictIdAction(studentId: number): Promise<SyncDistrictIdResult> {
	await requireSession()
	if (!Number.isInteger(studentId)) {
		return {ok: false, reason: "failed"}
	}
	try {
		const {districtId} = await SyncStudentDistrictId(studentId)
		revalidatePath(`/students/${studentId}`)
		return districtId ? {ok: true, districtId} : {ok: false, reason: "failed"}
	} catch (error) {
		console.error(`District id sync failed for student ${studentId}`, error)
		const response = (error as { response?: { status?: number, data?: unknown } }).response
		// 404 and 502 each cover several cases, which only the plain-text body tells apart.
		const message = String(response?.data ?? "")
		if (response?.status == 404 && message.includes("Tabroom has no district id")) {
			return {ok: false, reason: "noDistrictId"}
		}
		if (response?.status == 404 && message.includes("student not found")) {
			return {ok: false, reason: "notFound"}
		}
		if (response?.status == 502) {
			return {ok: false, reason: message.includes("denied access") ? "accessDenied" : "tabroom"}
		}
		return {ok: false, reason: "failed"}
	}
}
