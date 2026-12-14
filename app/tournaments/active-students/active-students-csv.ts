import { TournamentActiveStudent } from "@/app/lib/domain";
import { toCsv } from "@/app/lib/csv";

// Builds the active students CSV: one row per student, in the order given (the backend sorts by
// school, then last name, then first name). district_id is empty for students not yet synced.
export function buildActiveStudentsCsv(students: TournamentActiveStudent[]): string {
	const header = ["school_name", "last_name", "first_name", "middle_name", "district_id", "tabroom_id"]
	const rows = students.map(student => [
		student.schoolName,
		student.lastName,
		student.firstName,
		student.middleName,
		student.districtId ?? "",
		String(student.tabroomId),
	])
	return toCsv([header, ...rows])
}
