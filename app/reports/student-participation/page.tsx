import { GetStudentParticipationReport } from "@/app/lib/client";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";

export default async function Page() {
	const students = await GetStudentParticipationReport()
	const activeCount = students.filter(student => student.tournaments.some(tournament => tournament.active)).length
	return (
		<div className="grid gap-6 p-6 sm:grid-cols-2">
			<div className="flex flex-col gap-3">
				<StatCard
					label="Active Students"
					value={activeCount}
					description="Students with at least one active tournament entry"
					color="blue"
				/>
				<Button asChild className="w-full bg-blue-600 text-white hover:bg-blue-700">
					<a href="/api/reports/students/participation/csv?active=true" download>Download Active CSV</a>
				</Button>
			</div>
			<div className="flex flex-col gap-3">
				<StatCard
					label="Total Students"
					value={students.length}
					description="Students entered in any imported tournament"
					color="violet"
				/>
				<Button asChild className="w-full bg-violet-600 text-white hover:bg-violet-700">
					<a href="/api/reports/students/participation/csv" download>Download Full CSV</a>
				</Button>
			</div>
		</div>
	)
}
