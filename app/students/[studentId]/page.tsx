import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { GetStudent } from "@/app/lib/client";
import { Student } from "@/app/lib/domain";
import { UNNAMED_SCHOOL } from "@/app/schools/unnamed-school";
import { BearButton } from "@/app/students/[studentId]/bear-button";
import { StudentTournamentsTable } from "@/app/students/[studentId]/student-tournaments-table";
import { SyncDistrictIdButton } from "@/app/students/[studentId]/sync-district-id-button";
import { StatCard } from "@/components/stat-card";

// null when the backend has no such student (404) or rejects the id as invalid (400).
async function findStudent(studentId: string): Promise<Student | null> {
	if (!/^\d+$/.test(studentId)) {
		return null
	}
	try {
		return await GetStudent(studentId)
	} catch (error) {
		const status = (error as { response?: { status?: number } }).response?.status
		if (status == 404 || status == 400) {
			return null
		}
		throw error
	}
}

export default async function Page({params}: { params: Promise<{ studentId: string }> }) {
	const student = await findStudent((await params).studentId)
	if (!student) {
		notFound()
	}
	const name = [student.firstName, student.middleName, student.lastName].filter(part => part != "").join(" ")
	const schoolName = student.schoolName || UNNAMED_SCHOOL

	return (
		<div className="flex flex-col gap-6 p-6">
			<div className="flex flex-col gap-2">
				<Link
					href={`/schools/${student.schoolId}`}
					className="inline-flex w-fit items-center gap-1 text-sm text-muted-foreground hover:underline"
				>
					<ArrowLeftIcon className="size-4"/>
					{schoolName}
				</Link>
				<h1 className="text-center text-3xl font-bold italic tracking-tight">{name}</h1>
				<p className="text-center text-muted-foreground">
					{schoolName} · Class of {student.gradYear}
				</p>
				<BearButton studentId={student.tabroomId} bearGiven={student.metadata?.bear_given === true}/>
			</div>
			<div className="grid items-start gap-6 sm:grid-cols-2">
				<StatCard
					label="Tournaments"
					value={student.tournaments.length}
					description="Imported tournaments this student was entered in"
					color="blue"
				/>
				<div className="flex flex-col gap-3">
					<StatCard
						label="District ID"
						value={student.metadata?.districtId ?? "—"}
						description={student.metadata?.districtId ? "From the student's stored metadata" : "No district ID yet"}
						color="violet"
					/>
					<SyncDistrictIdButton studentId={student.tabroomId} districtId={student.metadata?.districtId}/>
				</div>
			</div>
			<StudentTournamentsTable tournaments={student.tournaments}/>
		</div>
	)
}
