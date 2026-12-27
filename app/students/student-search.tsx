"use client"

import { useEffect, useState } from "react";
import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { StudentSearchResponse } from "@/app/lib/domain";
import { UNNAMED_SCHOOL } from "@/app/schools/unnamed-school";
import { formatName } from "@/app/students/format-name";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const DEBOUNCE_MS = 250

// Kept in memory so going back from a student restores the search. Not in the URL, because student
// names should stay out of URLs and logs.
let lastQuery = ""
let lastResults: StudentSearchResponse | null = null

// Commas become spaces so "Smith, Jane" works: the backend only splits on whitespace.
function normalize(query: string) {
	return query.split(/[\s,]+/).filter(word => word != "").join(" ")
}

export function StudentSearch() {
	const [query, setQuery] = useState(lastQuery)
	const [results, setResults] = useState(lastResults)
	// The search that last finished, whether or not it failed.
	const [finished, setFinished] = useState<{ search: string, failed: boolean } | null>(null)
	const [attempt, setAttempt] = useState(0)
	const search = normalize(query)

	useEffect(() => {
		if (search == "") {
			return
		}
		const controller = new AbortController()
		const timeout = setTimeout(async () => {
			try {
				const response = await fetch("/api/students/search", {
					method: "POST",
					headers: {"Content-Type": "application/json"},
					body: JSON.stringify({query: search}),
					signal: controller.signal,
				})
				if (!response.ok) {
					throw new Error(`Student search failed with status ${response.status}`)
				}
				const found: StudentSearchResponse = await response.json()
				if (controller.signal.aborted) {
					return
				}
				lastResults = found
				setResults(found)
				setFinished({search, failed: false})
			} catch (error) {
				// Aborted means a newer search replaced this one.
				if (!controller.signal.aborted) {
					console.error(error)
					setFinished({search, failed: true})
				}
			}
		}, DEBOUNCE_MS)
		return () => {
			clearTimeout(timeout)
			controller.abort()
		}
	}, [search, attempt])

	const changeQuery = (value: string) => {
		lastQuery = value
		setQuery(value)
		if (normalize(value) == "") {
			lastResults = null
			setResults(null)
			setFinished(null)
		}
	}

	const retry = () => {
		setFinished(null)
		setAttempt(current => current + 1)
	}

	const searching = search != "" && finished?.search != search
	const failed = !searching && finished?.failed === true
	const students = failed ? [] : results?.students ?? []

	const status = () => {
		if (search == "") {
			return "Type a name to find a student."
		}
		if (failed) {
			return "Search failed."
		}
		return searching ? "Searching..." : "No students match your search."
	}

	const footer = () => {
		if (students.length == 0) {
			return ""
		}
		if (searching) {
			return "Searching..."
		}
		if (results?.hasMore) {
			return `Showing the first ${students.length} matches. Keep typing to narrow it down.`
		}
		return students.length == 1 ? "1 matching student." : `${students.length} matching students.`
	}

	return (
		<div className="flex flex-col gap-6 p-6">
			<h1 className="text-center text-2xl font-semibold">Student Search</h1>

			<div className="relative w-full max-w-sm">
				<SearchIcon
					className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/>
				<Input
					value={query}
					onChange={event => changeQuery(event.target.value)}
					placeholder="Search by name"
					aria-label="Search students by name"
					autoComplete="off"
					autoFocus
					maxLength={200}
					className="pl-8"
				/>
			</div>

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Name</TableHead>
							<TableHead>School</TableHead>
							<TableHead>Grad Year</TableHead>
							<TableHead>District ID</TableHead>
						</TableRow>
					</TableHeader>
					{/* Earlier results stay up, dimmed, while the next search runs. */}
					<TableBody className={cn("transition-opacity", searching && students.length > 0 && "opacity-50")}>
						{students.length == 0 ? (
							<TableRow>
								<TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
									{status()}
									{failed && (
										<Button variant="link" className="cursor-pointer" onClick={retry}>
											Try again
										</Button>
									)}
								</TableCell>
							</TableRow>
						) : students.map(student => (
							<TableRow key={student.tabroomId} className="relative">
								<TableCell className="font-medium">
									{/* The link's ::after covers the row, so clicking anywhere on it opens the student. */}
									<Link
										href={`/students/${student.tabroomId}`}
										className="after:absolute after:inset-0 hover:underline"
									>
										{formatName(student)}
									</Link>
								</TableCell>
								<TableCell className={cn(student.schoolName == "" && "italic text-muted-foreground")}>
									{student.schoolName || UNNAMED_SCHOOL}
								</TableCell>
								<TableCell className="tabular-nums">{student.gradYear}</TableCell>
								<TableCell className="tabular-nums">{student.districtId ?? "—"}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
			<p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">{footer()}</p>
		</div>
	)
}
