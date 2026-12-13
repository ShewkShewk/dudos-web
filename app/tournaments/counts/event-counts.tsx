import { EventSchoolCounts, Tournament, TournamentEventSchoolCounts } from "@/app/lib/domain";
import { useCallback, useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface CountsByEventsProps {
	tournament: Tournament
	refreshKey: number
}

export function CountsByEventsTable({tournament, refreshKey}: CountsByEventsProps) {
	const [eventCounts, setEventCounts] = useState<TournamentEventSchoolCounts | null>(null)
	const refreshEventCounts = useCallback(async () => {
		const response = await fetch(`/api/tournaments/${tournament.id}/events/schools`)
		if (!response.ok) {
			throw new Error(`Failed to fetch event counts for ${tournament.id}`)
		}
		response.json().then(r => setEventCounts(r))
	}, [tournament.id])

	useEffect(() => {
		refreshEventCounts()
	}, [refreshEventCounts, refreshKey])

	if (eventCounts == null) {
		return (
			<div>
				Retrieving event counts...
			</div>
		)
	}

	return (
		<div>
			{eventCounts.events.length == 0 &&
                <h2 className="mt-4 text-center text-xl font-semibold">No active entries</h2>}

			<div className="min-w-0 max-w-full columns-1 gap-1 space-y-1 overflow-hidden md:columns-2 mt-1">
				{eventCounts.events.map(event => (
					<div key={event.id} className="inline-block w-full min-w-0 max-w-full break-inside-avoid overflow-hidden">
						<EventCountsCard event={event}/>
					</div>
				))}
			</div>
		</div>
	)
}

function EventCountsCard({event}: { event: EventSchoolCounts }) {
	return (
		<Card className="m-1 p-0 border rounded-sm gap-0">
			<CardHeader className="items-center text-center text-sm">
				<CardTitle className="font-light leading-tight">{event.name}</CardTitle>
			</CardHeader>
			<CardContent className="p-1">
				<Table className="w-full table-fixed">
					<colgroup>
						<col className="w-[60%]"/>
						<col className="w-[20%]"/>
						<col className="w-[20%]"/>
					</colgroup>
					<TableHeader>
						<TableRow className="text-sm">
							<TableHead className="py-0 text-xs">School</TableHead>
							<TableHead className="py-0 text-xs text-right">Entries</TableHead>
							<TableHead className="py-0 text-xs text-right">Students</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{event.schools.map(school => (
							<TableRow key={school.id} className="even:bg-gray-200">
								<TableCell className="py-0 text-xs whitespace-normal wrap-break-words">{school.name}</TableCell>
								<TableCell className="py-0 text-xs text-right tabular-nums">{school.entryCount}</TableCell>
								<TableCell className="py-0 text-xs text-right tabular-nums">{school.studentCount}</TableCell>
							</TableRow>
						))}
					</TableBody>
					<TableFooter>
						<TableRow className="font-bold">
							<TableCell className="py-0 text-xs">Total</TableCell>
							<TableCell className="py-0 text-xs text-right tabular-nums">{event.entryCount}</TableCell>
							<TableCell className="py-0 text-xs text-right tabular-nums">{event.studentCount}</TableCell>
						</TableRow>
					</TableFooter>
				</Table>
			</CardContent>
		</Card>
	)
}
