"use client"

import { useTransition } from "react";
import { toast } from "sonner";
import { SyncDistrictIdResult, syncStudentDistrictIdAction } from "@/app/students/actions";
import { Button } from "@/components/ui/button";

const syncErrors: Record<Exclude<SyncDistrictIdResult, { ok: true }>["reason"], string> = {
	noDistrictId: "Tabroom has no district ID for this student.",
	notFound: "This student is no longer in dudOS.",
	accessDenied: "Tabroom denied access to this student's school.",
	tabroom: "Couldn't look this student up in Tabroom. Try again later.",
	failed: "District ID sync failed.",
}

function successMessage(previous: string | undefined, current: string) {
	if (!previous) {
		return `District ID synced: ${current}`
	}
	return previous == current ? "District ID is already up to date" :
		`District ID updated from ${previous} to ${current}`
}

interface SyncDistrictIdButtonProps {
	studentId: number
	// undefined when the student has no district id yet.
	districtId: string | undefined
}

export function SyncDistrictIdButton({studentId, districtId}: SyncDistrictIdButtonProps) {
	// Stays pending until the page has re-rendered with the synced id.
	const [syncing, startSyncing] = useTransition()

	const sync = () => startSyncing(async () => {
		try {
			const result = await syncStudentDistrictIdAction(studentId)
			if (result.ok) {
				toast.success(successMessage(districtId, result.districtId), {position: "top-center"})
			} else {
				toast.error(syncErrors[result.reason], {position: "top-center"})
			}
		} catch {
			toast.error(syncErrors.failed, {position: "top-center"})
		}
	})

	const label = districtId ? "Re-sync District ID" : "Sync District ID"

	return (
		<Button
			className="w-full cursor-pointer bg-violet-600 text-white hover:bg-violet-700"
			disabled={syncing}
			onClick={sync}
		>
			{syncing ? "Syncing..." : label}
		</Button>
	)
}
