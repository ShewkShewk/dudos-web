import { StudentParticipationReport } from "@/app/lib/domain";

// Builds the student participation CSV: one row per student, in the order given, followed by one
// column per tournament any student attended, ordered by tournament id. A tournament cell is "X"
// when the student was entered in that tournament and empty otherwise. Active status is ignored.
export function buildParticipationCsv(students: StudentParticipationReport[]): string {
	const tournamentNames = new Map<number, string>()
	for (const student of students) {
		for (const tournament of student.tournaments) {
			tournamentNames.set(tournament.tournamentId, tournament.tournamentName)
		}
	}
	const tournamentIds = [...tournamentNames.keys()].sort((a, b) => a - b)

	const header = [
		"student_first_name",
		"student_last_name",
		"school_name",
		"tournament_count",
		...tournamentIds.map(id => tournamentHeader(id, tournamentNames)),
	]
	const rows = students.map(student => {
		const attended = new Set(student.tournaments.map(tournament => tournament.tournamentId))
		return [
			student.studentFirstName,
			student.studentLastName,
			student.schoolName,
			String(student.tournamentCount),
			...tournamentIds.map(id => attended.has(id) ? "X" : ""),
		]
	})

	// The BOM makes Excel read the file as UTF-8, so accented names display correctly.
	return "﻿" + [header, ...rows].map(row => row.map(escapeCsvField).join(",")).join("\r\n") + "\r\n"
}

// The tournament's name, or its id when it has no stored name. A name shared by more than one
// tournament gets the id appended so each column can be told apart.
function tournamentHeader(id: number, tournamentNames: Map<number, string>): string {
	const name = tournamentNames.get(id) ?? ""
	if (name == "") {
		return String(id)
	}
	const shared = [...tournamentNames.values()].filter(other => other == name).length > 1
	return shared ? `${name} (${id})` : name
}

function escapeCsvField(value: string): string {
	if (/[",\r\n]/.test(value)) {
		return `"${value.replace(/"/g, '""')}"`
	}
	return value
}

// Keeps only the tournaments where the student is marked active, and recounts tournamentCount to
// match. Students with no active tournaments stay in, with a count of 0.
export function activeTournamentsOnly(students: StudentParticipationReport[]): StudentParticipationReport[] {
	return students.map(student => {
		const tournaments = student.tournaments.filter(tournament => tournament.active)
		return {...student, tournaments, tournamentCount: tournaments.length}
	})
}
