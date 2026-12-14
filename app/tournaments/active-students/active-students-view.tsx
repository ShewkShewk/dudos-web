"use client"

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Tournament, TournamentActiveStudent } from "@/app/lib/domain";
import { TournamentTool } from "@/app/tournaments/tournament-tool";
import { SyncDistrictIdsResult, syncTournamentDistrictIdsAction } from "@/app/tournaments/actions";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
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
import { cn } from "@/lib/utils";

const syncErrors: Record<Exclude<SyncDistrictIdsResult, { ok: true }>["reason"], string> = {
	tabroom: "Tabroom rejected the login. District IDs fetched before that were saved.",
	notFound: "This tournament hasn't been imported.",
	failed: "District ID sync failed.",
}

export function ActiveStudentsView() {
	return (
		<TournamentTool>
			{(tournament, refreshKey) => <ActiveStudentsReport tournament={tournament} refreshKey={refreshKey}/>}
		</TournamentTool>
	)
}

interface ActiveStudentsReportProps {
	tournament: Tournament
	refreshKey: number
}

function ActiveStudentsReport({tournament, refreshKey}: ActiveStudentsReportProps) {
	const [students, setStudents] = useState<TournamentActiveStudent[] | null>(null)
	const [syncing, setSyncing] = useState(false)
	const refreshStudents = useCallback(async () => {
		const response = await fetch(`/api/tournaments/${tournament.id}/reports/students/active`)
		if (!response.ok) {
			throw new Error(`Failed to fetch active students for ${tournament.id}`)
		}
		response.json().then((r: TournamentActiveStudent[]) => setStudents(r))
	}, [tournament.id])

	useEffect(() => {
		refreshStudents()
	}, [refreshStudents, refreshKey])

	const sync = async (force: boolean) => {
		setSyncing(true)
		toast.info(force ? "Re-syncing every district ID. This can take a few minutes." :
			"Syncing missing district IDs. This can take a few minutes.", {position: "top-center"})
		try {
			const result = await syncTournamentDistrictIdsAction(tournament.id, force)
			if (result.ok) {
				toast.success("Sync finished", {position: "top-center"})
			} else {
				toast.error(syncErrors[result.reason], {position: "top-center"})
			}
		} catch {
			// The request itself failed, e.g. it ran past the time limit. The backend keeps going and
			// saves what it finds, so a later refresh shows the real state.
			toast.error("District ID sync didn't finish in time. Refresh in a few minutes to see the results.",
				{position: "top-center"})
		} finally {
			setSyncing(false)
			// A sync saves what it fetched even when it fails part way, so always re-read the counts.
			refreshStudents().catch(console.error)
		}
	}

	if (students == null) {
		return (
			<div>
				Retrieving active students...
			</div>
		)
	}

	const missingCount = students.filter(student => student.districtId == null).length

	return (
		<div className="grid gap-6 p-6 sm:grid-cols-2">
			<div className="flex flex-col gap-3">
				<StatCard
					label="Active Students"
					value={students.length}
					description="Students with at least one active entry in this tournament"
					color="blue"
				/>
				<Button asChild
						className={cn("w-full bg-blue-600 text-white hover:bg-blue-700", syncing && "pointer-events-none opacity-50")}>
					<a href={`/api/tournaments/${tournament.id}/reports/students/active/csv`} download
					   aria-disabled={syncing} tabIndex={syncing ? -1 : undefined}>
						Download CSV
					</a>
				</Button>
			</div>
			<div className="flex flex-col gap-3">
				<StatCard
					label="Missing District IDs"
					value={missingCount}
					description="Active students with no district ID yet"
					color="violet"
				/>
				<div className="grid gap-3 sm:grid-cols-2">
					<Button className="w-full cursor-pointer bg-violet-600 text-white hover:bg-violet-700"
							disabled={syncing || missingCount == 0}
							onClick={() => sync(false)}>
						{syncing ? "Syncing..." : "Sync Missing District IDs"}
					</Button>
					<AlertDialog>
						<AlertDialogTrigger asChild>
							<Button variant="outline" className="w-full cursor-pointer" disabled={syncing}>
								Force Re-sync
							</Button>
						</AlertDialogTrigger>
						<AlertDialogContent>
							<AlertDialogHeader>
								<AlertDialogTitle>Re-sync every district ID?</AlertDialogTitle>
								<AlertDialogDescription>
									Every student entered in {tournament.name} is looked up in Tabroom again, and their
									stored district ID is replaced. District IDs are shared across tournaments, so this
									also changes them everywhere else. It can take several minutes.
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
			</div>
		</div>
	)
}
