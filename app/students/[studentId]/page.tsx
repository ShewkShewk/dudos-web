import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";
import { GetStudent } from "@/app/lib/client";
import { Student } from "@/app/lib/domain";
import { UNNAMED_SCHOOL } from "@/app/schools/unnamed-school";
import { BearButton } from "@/app/students/[studentId]/bear-button";
import { StudentTournamentsTable } from "@/app/students/[studentId]/student-tournaments-table";
import { SyncDistrictIdButton } from "@/app/students/[studentId]/sync-district-id-button";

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
				<div className="mt-2 flex flex-wrap items-center justify-center gap-3">
					<SyncDistrictIdButton studentId={student.tabroomId} districtId={student.metadata?.districtId}/>
					<BearButton studentId={student.tabroomId} bearGiven={student.metadata?.bear_given === true}/>
				</div>
			</div>
			<StudentTournamentsTable tournaments={student.tournaments}/>
		</div>
	)
}
