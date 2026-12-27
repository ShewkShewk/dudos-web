import { SearchStudents } from "@/app/lib/client";
import { StudentSearchResponse } from "@/app/lib/domain";
import { auth } from "@/auth";

import { NextRequest, NextResponse } from 'next/server';

const RESULT_LIMIT = 25
const MAX_QUERY_LENGTH = 200

// A POST, like the backend endpoint, so student names stay out of URLs and request logs.
export async function POST(request: NextRequest) {
	const session = await auth()
	if (!session?.user) {
		return Response.json({error: 'Unauthorized'}, {status: 401})
	}
	const body = await request.json().catch(() => null)
	const query: unknown = body?.query
	if (typeof query != "string" || query.trim() == "" || query.length > MAX_QUERY_LENGTH) {
		return Response.json({error: 'Invalid query'}, {status: 400})
	}
	try {
		// The backend doesn't say when it cut the list short, so ask for one more than is shown.
		const students = await SearchStudents(query, RESULT_LIMIT + 1)
		const response: StudentSearchResponse = {
			students: students.slice(0, RESULT_LIMIT),
			hasMore: students.length > RESULT_LIMIT,
		}
		return NextResponse.json(response)
	} catch (error) {
		// Log only the status: the error object also holds the request body, which has the name in it.
		const status = (error as { response?: { status?: number } }).response?.status
		console.error(`Student search failed (backend status: ${status ?? "none"})`)
		return Response.json({error: 'Search failed'}, {status: 502})
	}
}
