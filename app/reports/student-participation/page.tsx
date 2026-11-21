import { GetStudentParticipationReport } from "@/app/lib/client";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";

export default async function Page() {
	const students = await GetStudentParticipationReport()
	const activeCount = students.filter(student => student.tournaments.some(tournament => tournament.active)).length
	return (
		<div className="flex flex-col gap-6 p-6">
			<div className="grid gap-6 sm:grid-cols-2">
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
			<div>
				<Button asChild className="bg-blue-600 text-white hover:bg-blue-700">
					<a href="/api/reports/students/participation/csv" download>Download CSV</a>
				</Button>
			</div>
		</div>
	)
}
