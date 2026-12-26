"use client"

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCwIcon } from "lucide-react";
import { toast } from "sonner";
import { SyncSchoolDistrictIdsResult, syncSchoolDistrictIdsAction } from "@/app/schools/actions";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
	AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const syncErrors: Record<Exclude<SyncSchoolDistrictIdsResult, { ok: true }>["reason"], string> = {
	notFound: "This school is no longer in dudOS.",
	accessDenied: "Tabroom denied access to this school. District IDs fetched before that were saved.",
	tabroom: "A Tabroom lookup failed, so the sync stopped early. District IDs fetched before that were saved.",
	failed: "District ID sync failed.",
}

interface SyncDistrictIdsButtonsProps {
	schoolId: number
	schoolName: string
	studentCount: number
	missingCount: number
}

export function SyncDistrictIdsButtons({schoolId, schoolName, studentCount, missingCount}: SyncDistrictIdsButtonsProps) {
	const router = useRouter()
	// Stays pending until the page has re-rendered with the synced ids.
	const [syncing, startSyncing] = useTransition()

	const sync = (force: boolean) => startSyncing(async () => {
		try {
			const result = await syncSchoolDistrictIdsAction(schoolId, force)
			if (result.ok) {
				// A student with no id in Tabroom isn't an error, so some can still be missing.
				toast.success("Sync finished. Any district IDs still missing aren't in Tabroom.", {position: "top-center"})
			} else {
				toast.error(syncErrors[result.reason], {position: "top-center"})
			}
		} catch {
			// The request itself failed, e.g. it ran past the time limit, so the outcome is unknown.
			toast.error("Couldn't confirm the sync finished. Refresh in a few minutes to see the results.",
				{position: "top-center"})
			router.refresh()
		}
	})

	return (
		<div className="flex flex-wrap items-center gap-3">
			<Button
				className="cursor-pointer bg-violet-600 text-white tabular-nums hover:bg-violet-700"
				disabled={syncing || missingCount == 0}
				aria-busy={syncing}
				onClick={() => sync(false)}
			>
				<RefreshCwIcon className={cn(syncing && "animate-spin")} aria-hidden/>
				{syncing ? "Syncing..." : `Sync Missing District IDs (${missingCount})`}
			</Button>
			<AlertDialog>
				<AlertDialogTrigger asChild>
					<Button variant="outline" className="cursor-pointer" disabled={syncing || studentCount == 0}>
						Force Re-sync
					</Button>
				</AlertDialogTrigger>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Re-sync every district ID?</AlertDialogTitle>
						<AlertDialogDescription>
							Every student currently at {schoolName} ({studentCount}) is looked up in Tabroom again, and
							their stored district ID is replaced with the one found there. Students with no district ID
							in Tabroom keep the one they have.
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
						<AlertDialogAction className="cursor-pointer" onClick={() => sync(true)}>
							Re-sync
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	)
}
