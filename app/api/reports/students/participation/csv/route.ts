import { GetStudentParticipationReport } from "@/app/lib/client";
import { auth } from "@/auth";
import { activeTournamentsOnly, buildParticipationCsv } from "@/app/reports/student-participation/participation-csv";

import { NextRequest } from 'next/server';

// GET returns the student participation report as a CSV download, covering every imported tournament.
// ?active=true limits each student to the tournaments where they are marked active.
export async function GET(request: NextRequest) {
	const session = await auth()
	if (!session?.user) {
		return Response.json({error: 'Unauthorized'}, {status: 401})
	}
	const active = request.nextUrl.searchParams.get("active")
	if (active != null && active != "true") {
		return Response.json({error: 'Invalid active parameter'}, {status: 400})
	}

	const report = await GetStudentParticipationReport()
	const students = active == "true" ? activeTournamentsOnly(report) : report
	const date = new Intl.DateTimeFormat("en-CA", {timeZone: "America/Chicago"}).format(new Date())
	const fileName = `Student Participation${active == "true" ? " (Active)" : ""} - ${date}.csv`
	return new Response(buildParticipationCsv(students), {
		headers: {
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": `attachment; filename="${fileName}"`,
		},
	})
}
