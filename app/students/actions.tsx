"use server"

import { revalidatePath } from "next/cache"
import { PatchStudentMetadata } from "@/app/lib/client";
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
