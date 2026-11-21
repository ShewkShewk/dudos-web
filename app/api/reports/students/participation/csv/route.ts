import { GetStudentParticipationReport } from "@/app/lib/client";
import { auth } from "@/auth";
import { buildParticipationCsv } from "@/app/reports/student-participation/participation-csv";

// GET returns the student participation report as a CSV download, covering every imported tournament.
export async function GET() {
	const session = await auth()
	if (!session?.user) {
		return Response.json({error: 'Unauthorized'}, {status: 401})
	}
	const students = await GetStudentParticipationReport()
	const date = new Intl.DateTimeFormat("en-CA", {timeZone: "America/Chicago"}).format(new Date())
	const fileName = `Student Participation - ${date}.csv`
	return new Response(buildParticipationCsv(students), {
		headers: {
			"Content-Type": "text/csv; charset=utf-8",
			"Content-Disposition": `attachment; filename="${fileName}"`,
		},
	})
}
