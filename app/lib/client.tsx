import "server-only";
import apiRequest from "@/app/lib/auth";
import {
	EntryAward,
	Event,
	School,
	SchoolStudent,
	SpeakerAward,
	Student,
	StudentMetadata,
	StudentParticipationReport,
	StudentSearchResult,
	Summary,
	Tournament,
	TournamentActiveStudent,
	TournamentEventSchoolCounts,
	TournamentPairings,
	TournamentSchoolResult,
	TournamentSchoolsStatus
} from "@/app/lib/domain";

export async function GetTournaments(): Promise<Tournament[]> {
	return apiRequest<Tournament[]>("/tournaments", {method: "GET"})
}

export async function ImportTournament(tournamentId: number) {
	return apiRequest(`/tournaments/${tournamentId}/import`, {method: "POST"})
}

export async function DeleteTournament(tournamentId: number) {
	return apiRequest(`/tournaments/${tournamentId}`, {method: "DELETE"})
}

export async function GetLatestPairings(tournamentId: string): Promise<TournamentPairings> {
	return apiRequest<TournamentPairings>(`/tournaments/${tournamentId}/pairings/latest`, {method: "GET"})
}

// Marks every judge the last import stored for the section as started in Tabroom. The pairings keep
// their old started flags until the next import. Safe to repeat. 409 when the section has no judges
// or a judge has no Tabroom account, 502 when Tabroom refused; other judges may still have started.
export async function StartSection(sectionId: number) {
	return apiRequest(`/sections/${sectionId}/start`, {method: "POST"})
}

export async function GetSchoolsStatus(tournamentId: string): Promise<TournamentSchoolsStatus> {
	return apiRequest<TournamentSchoolsStatus>(`/tournaments/${tournamentId}/schools/status`, {method: "GET"})
}

export async function GetEventSchoolCounts(tournamentId: string): Promise<TournamentEventSchoolCounts> {
	return apiRequest<TournamentEventSchoolCounts>(`/tournaments/${tournamentId}/events/schools`, {method: "GET"})
}

export async function GetEvents(tournamentId: string): Promise<Event[]> {
	return apiRequest<Event[]>(`/tournaments/${tournamentId}/events`, {method: "GET"})
}

export async function GetSchoolResults(tournamentId: string): Promise<TournamentSchoolResult[] | null> {
	return apiRequest<TournamentSchoolResult[] | null>(`/tournaments/${tournamentId}/schools/results`, {method: "GET"})
}

export async function GetSpeakerAwards(tournamentId: string, eventId: string, limit: string | null): Promise<SpeakerAward[]> {
	return apiRequest<SpeakerAward[]>(`/tournaments/${tournamentId}/events/${eventId}/awards/speakers`, {
		method: "GET",
		params: limit == null ? {} : {limit}
	})
}

export async function GetEntryAwards(tournamentId: string, eventId: string, limit: string | null): Promise<EntryAward[]> {
	return apiRequest<EntryAward[]>(`/tournaments/${tournamentId}/events/${eventId}/awards/entries`, {
		method: "GET",
		params: limit == null ? {} : {limit}
	})
}

export async function GetSummary(): Promise<Summary> {
	return apiRequest<Summary>(`/summary`, {method: "GET"})
}

// Every school, ordered by name, including ones with no remaining tournament (both counts 0).
// Unnamed schools ("") sort last.
export async function GetSchools(): Promise<School[]> {
	return apiRequest<School[]>(`/schools`, {method: "GET"})
}

// Every student currently attributed to the school, with or without an active entry. Ordered by last
// name, first name, then Tabroom id. 404 when the school isn't stored.
export async function GetSchoolStudents(schoolId: number): Promise<SchoolStudent[]> {
	return apiRequest<SchoolStudent[]>(`/schools/${schoolId}/students`, {method: "GET"})
}

// Looks up district ids in Tabroom for the school's current students, one request per student. force
// re-checks students that already have one. Students with no id in Tabroom are not an error. 502 when
// any lookup failed: the sync stops early, but ids fetched before that are saved.
export async function SyncSchoolStudentDistrictIds(schoolId: number, force: boolean) {
	return apiRequest(`/schools/${schoolId}/students/district-ids/sync`, {
		method: "POST",
		params: force ? {force: "true"} : {},
	})
}

// Students whose first, middle or last name contains every word of the query, in any order and case.
// Last names starting with one of the words come first. limit is at most 100, and nothing says
// whether it cut the list short.
export async function SearchStudents(query: string, limit: number): Promise<StudentSearchResult[]> {
	return apiRequest<StudentSearchResult[]>(`/students/search`, {method: "POST", data: {query, limit}})
}

// Tournaments are ordered by start date, undated ones last. 404 when the student isn't stored.
export async function GetStudent(studentId: string): Promise<Student> {
	return apiRequest<Student>(`/students/${studentId}`, {method: "GET"})
}

// Sets each key in changes and leaves the student's other metadata alone. Creates the metadata if
// there is none. Returns the whole document after the change.
export async function PatchStudentMetadata(studentId: number, changes: Partial<StudentMetadata>): Promise<StudentMetadata> {
	return apiRequest<StudentMetadata>(`/students/${studentId}/metadata`, {method: "PATCH", data: changes})
}

// Looks the student up in Tabroom and overwrites their stored district id. Returns the whole metadata
// document after the change. Any failure leaves the stored id as it was: 404 when the student isn't
// stored or Tabroom has no district id for them, 502 when the Tabroom lookup failed.
export async function SyncStudentDistrictId(studentId: number): Promise<StudentMetadata> {
	return apiRequest<StudentMetadata>(`/students/${studentId}/district-id/sync`, {method: "POST"})
}

export async function GetStudentParticipationReport(): Promise<StudentParticipationReport[]> {
	return apiRequest<StudentParticipationReport[]>(`/reports/students/participation`, {method: "GET"})
}

// Ordered by school name, then last name, first name and Tabroom id. Each student appears once.
export async function GetTournamentActiveStudents(tournamentId: string): Promise<TournamentActiveStudent[]> {
	return apiRequest<TournamentActiveStudent[]>(`/tournaments/${tournamentId}/reports/students/active`, {method: "GET"})
}

// Looks up district ids in Tabroom for the tournament's students, one request per student, so it can
// take a long time. force re-checks students that already have one. Returns 200 even when some
// schools were skipped; 502 when Tabroom rejected the login.
export async function SyncTournamentStudentDistrictIds(tournamentId: number, force: boolean) {
	return apiRequest(`/tournaments/${tournamentId}/students/district-ids/sync`, {
		method: "POST",
		params: force ? {force: "true"} : {},
	})
}
