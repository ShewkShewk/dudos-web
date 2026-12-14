import { GetTournamentActiveStudents, GetTournaments } from "@/app/lib/client";
import { auth } from "@/auth";
import { centralDate, csvDownloadHeaders } from "@/app/lib/csv";
import { buildActiveStudentsCsv } from "@/app/tournaments/active-students/active-students-csv";

import { NextRequest } from 'next/server';

// GET returns the tournament's active students, with their district ids, as a CSV download.
export async function GET(request: NextRequest, {params}: { params: Promise<{ tournamentId: string; }>; }) {
	const session = await auth()
	if (!session?.user) {
		return Response.json({error: 'Unauthorized'}, {status: 401})
	}
	const tournamentId = (await params).tournamentId
	const [students, tournaments] = await Promise.all([GetTournamentActiveStudents(tournamentId), GetTournaments()])
	const tournamentName = tournaments.find(tournament => String(tournament.id) == tournamentId)?.name || tournamentId
	const fileName = `${tournamentName} Active Students - ${centralDate()}.csv`
	return new Response(buildActiveStudentsCsv(students), {headers: csvDownloadHeaders(fileName)})
}
