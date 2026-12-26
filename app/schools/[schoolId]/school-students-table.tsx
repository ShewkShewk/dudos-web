"use client"

import { ReactNode, useMemo, useState } from "react";
import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { SchoolStudent } from "@/app/lib/domain";
import { PAGE_SIZE, TablePager } from "@/components/table-pager";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

function formatName(student: SchoolStudent) {
	const givenNames = [student.firstName, student.middleName].filter(name => name != "").join(" ")
	return [student.lastName, givenNames].filter(name => name != "").join(", ")
}

// Every word must appear in the name or district id, so "Ana Moss" and "Moss, Ana" both match.
function matches(student: SchoolStudent, words: string[]) {
	const text = [student.firstName, student.middleName, student.lastName, student.metadata?.districtId ?? ""]
		.join(" ")
		.toLowerCase()
	return words.every(word => text.includes(word))
}

interface SchoolStudentsTableProps {
	students: SchoolStudent[]
	// Shown beside the search box.
	actions?: ReactNode
}

// Students are shown in the backend's order: last name, first name, then Tabroom id.
export function SchoolStudentsTable({students, actions}: SchoolStudentsTableProps) {
	const [query, setQuery] = useState("")
	const [page, setPage] = useState(0)

	const visible = useMemo(() => {
		const words = query.toLowerCase().split(/[\s,]+/).filter(word => word != "")
		return students.filter(student => matches(student, words))
	}, [students, query])

	const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
	// Clamp in case the list shrank under the current page.
	const currentPage = Math.min(page, pageCount - 1)
	const pageStart = currentPage * PAGE_SIZE
	const pageStudents = visible.slice(pageStart, pageStart + PAGE_SIZE)

	return (
		<>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="relative w-full max-w-sm">
					<SearchIcon
						className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/>
					<Input
						value={query}
						onChange={event => {
							setQuery(event.target.value)
							setPage(0)
						}}
						placeholder="Search by name or district ID"
						aria-label="Search students"
						className="pl-8"
					/>
				</div>
				{actions}
			</div>

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Name</TableHead>
							<TableHead>Grad Year</TableHead>
							<TableHead>District ID</TableHead>
							<TableHead className="text-right">Tournaments</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{visible.length == 0 ? (
							<TableRow>
								<TableCell colSpan={4} className="py-6 text-center text-muted-foreground">
									{students.length == 0 ? "No students for this school." : "No students match your search."}
								</TableCell>
							</TableRow>
						) : pageStudents.map(student => (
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
								<TableCell className="tabular-nums">{student.gradYear}</TableCell>
								<TableCell className="tabular-nums">{student.metadata?.districtId ?? "—"}</TableCell>
								<TableCell className="text-right tabular-nums">{student.tournamentCount}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3">
				<p className="text-sm text-muted-foreground">
					{visible.length == 0 ?
						`Showing 0 of ${students.length} students.` :
						`Showing ${pageStart + 1}–${pageStart + pageStudents.length} of ${visible.length}` +
						(visible.length == students.length ? " students." : ` matching students (${students.length} total).`)}
				</p>
				<TablePager page={currentPage} pageCount={pageCount} onPageChange={setPage}/>
			</div>
		</>
	)
}
