import { Tournament } from "@/app/lib/domain";
import { useCallback, useEffect, useState } from "react";
import { TournamentSchoolsStatus } from "@/app/lib/domain";

const STATUS_POLL_INTERVAL_MS = 30_000

interface SchoolCheckInsProps {
	tournament: Tournament
	refreshKey: number
}

export function SchoolCheckInsTable({tournament, refreshKey}: SchoolCheckInsProps) {
	const [schoolsStatus, setSchoolsStatus] = useState<TournamentSchoolsStatus | null>(null)
	const refreshSchoolsStatus = useCallback(async () => {
		const response = await fetch(`/api/tournaments/${tournament.id}/schools/status`)
		if (!response.ok) {
			throw new Error(`Failed to fetch latest school status for ${tournament.id}`)
		}
		response.json().then(r => setSchoolsStatus(r))
	}, [tournament.id])

	useEffect(() => {
		refreshSchoolsStatus()
	}, [refreshSchoolsStatus, refreshKey])

	// Imports run on their own cadence elsewhere; just re-read the latest status.
	useEffect(() => {
		const interval = setInterval(() => {
			refreshSchoolsStatus().catch(console.error)
		}, STATUS_POLL_INTERVAL_MS)
		return () => clearInterval(interval)
	}, [refreshSchoolsStatus])

	if (schoolsStatus == null) {
		return (
			<div>
				Retrieving latest school status...
			</div>
		)
	}

	const notCheckedIn = schoolsStatus.schoolsStatus
		.filter(school => !school.checkedIn)
		.sort((a, b) => a.schoolName.localeCompare(b.schoolName));
	const checkedIn = schoolsStatus.schoolsStatus
		.filter(school => school.checkedIn)
		.sort((a, b) => a.schoolName.localeCompare(b.schoolName));

	return (
		<div>
			<div className="grid grid-cols-2 gap-2 mt-2 mx-1">
				<div className="flex flex-col">
					<div className="bg-red-400 text-center font-bold py-1 rounded-t-lg">
						Not Checked In
					</div>
					<div className="border-x border-b border-red-400 rounded-b-lg p-2 flex-1">
						{notCheckedIn.map(school => (
							<div key={school.id} className="text-red-600 text-center py-0.5 font-medium">
								{school.schoolName}
							</div>
						))}
					</div>
				</div>
				<div className="flex flex-col">
					<div className="bg-green-400 text-center font-bold py-1 rounded-t-lg">
						Checked In
					</div>
					<div className="border-x border-b border-green-400 rounded-b-lg p-2 flex-1">
						{checkedIn.map(school => (
							<div key={school.id} className="text-green-600 text-center py-0.5 font-medium">
								{school.schoolName}
							</div>
						))}
					</div>
				</div>
			</div>
		</div>
	)
}
