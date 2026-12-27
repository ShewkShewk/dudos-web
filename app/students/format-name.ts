import { Student } from "@/app/lib/domain";

// "Last, First Middle", leaving out any part that is "".
export function formatName(student: Pick<Student, "firstName" | "middleName" | "lastName">) {
	const givenNames = [student.firstName, student.middleName].filter(name => name != "").join(" ")
	return [student.lastName, givenNames].filter(name => name != "").join(", ")
}
