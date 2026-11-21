import { GetStudentParticipationReport } from "@/app/lib/client";
import { StatCard } from "@/components/stat-card";

export default async function Page() {
	const students = await GetStudentParticipationReport()
	const activeCount = students.filter(student => student.tournaments.some(tournament => tournament.active)).length
	return (
		<div className="grid gap-6 p-6 sm:grid-cols-2">
			<StatCard
				label="Active Students"
				value={activeCount}
				description="Students with at least one active tournament entry"
				color="blue"
			/>
			<StatCard
				label="Total Students"
				value={students.length}
				description="Students entered in any imported tournament"
				color="violet"
			/>
		</div>
	)
}
