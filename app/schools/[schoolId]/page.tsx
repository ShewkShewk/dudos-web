import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { GetSchools, GetSchoolStudents } from "@/app/lib/client";
import { SchoolStudentsTable } from "@/app/schools/[schoolId]/school-students-table";
import { SyncDistrictIdsButtons } from "@/app/schools/[schoolId]/sync-district-ids-buttons";
import { UNNAMED_SCHOOL } from "@/app/schools/unnamed-school";
import { StatCard } from "@/components/stat-card";

// The district id sync runs as a server action on this page, which gets the page's time limit. It makes
// one Tabroom request per student, so a large school can take a while.
export const maxDuration = 300

export default async function Page({params}: { params: Promise<{ schoolId: string }> }) {
	const {schoolId} = await params
	// The backend has no single-school endpoint, so the name and counts come from the full list.
	const school = (await GetSchools()).find(school => String(school.id) == schoolId)
	if (!school) {
		notFound()
	}
	const students = await GetSchoolStudents(school.id)

	return (
		<div className="flex flex-col gap-6 p-6">
			<div className="flex flex-col gap-2">
				<Link
					href="/schools"
					className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:underline"
				>
					<ArrowLeftIcon className="size-4"/>
					All schools
				</Link>
				<h1 className="text-center text-3xl font-bold italic tracking-tight">{school.name || UNNAMED_SCHOOL}</h1>
			</div>
			<div className="grid gap-6 sm:grid-cols-2">
				<StatCard
					label="Tournaments"
					value={school.tournamentCount}
					description="Imported tournaments this school checked in to"
					color="blue"
				/>
				<StatCard
					label="Students"
					value={school.studentCount}
					description="Students currently attributed to this school"
					color="violet"
				/>
			</div>
			<SchoolStudentsTable
				students={students}
				actions={
					<SyncDistrictIdsButtons
						schoolId={school.id}
						schoolName={school.name || UNNAMED_SCHOOL}
						studentCount={students.length}
						missingCount={students.filter(student => !student.metadata?.districtId).length}
					/>
				}
			/>
		</div>
	)
}
