"use client"

import { useMemo, useState } from "react";
import { ArrowDownIcon, ArrowUpIcon, ChevronLeftIcon, ChevronRightIcon, SearchIcon } from "lucide-react";
import { School } from "@/app/lib/domain";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type SortKey = "name" | "tournamentCount" | "studentCount"
type Sort = { key: SortKey, ascending: boolean }

const UNNAMED_SCHOOL = "(Unnamed school)"
const PAGE_SIZE = 15

// Unnamed schools ("") always sort after named ones, matching the backend's order.
function compareNames(a: School, b: School) {
	if (a.name == "" || b.name == "") {
		return Number(a.name == "") - Number(b.name == "")
	}
	return a.name.localeCompare(b.name)
}

function compareSchools(a: School, b: School, sort: Sort) {
	if (sort.key == "name") {
		if (a.name == "" || b.name == "") {
			return compareNames(a, b)
		}
		return sort.ascending ? compareNames(a, b) : compareNames(b, a)
	}
	const difference = a[sort.key] - b[sort.key]
	return (sort.ascending ? difference : -difference) || compareNames(a, b)
}

export function SchoolsDirectory({schools}: { schools: School[] }) {
	const [query, setQuery] = useState("")
	const [sort, setSort] = useState<Sort>({key: "name", ascending: true})
	const [page, setPage] = useState(0)

	const visible = useMemo(() => {
		const needle = query.trim().toLowerCase()
		return schools
			.filter(school => needle == "" || school.name.toLowerCase().includes(needle))
			.sort((a, b) => compareSchools(a, b, sort))
	}, [schools, query, sort])

	const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
	// Clamp in case the list shrank under the current page.
	const currentPage = Math.min(page, pageCount - 1)
	const pageStart = currentPage * PAGE_SIZE
	const pageSchools = visible.slice(pageStart, pageStart + PAGE_SIZE)

	const activeCount = schools.filter(school => school.tournamentCount > 0).length

	// Names start ascending; counts start descending, since the biggest schools are usually wanted first.
	const toggleSort = (key: SortKey) => {
		setPage(0)
		setSort(current => current.key == key ?
			{key, ascending: !current.ascending} :
			{key, ascending: key == "name"})
	}

	const sortableHead = (key: SortKey, label: string, className?: string) => (
		<TableHead className={className}>
			<button
				type="button"
				onClick={() => toggleSort(key)}
				className="inline-flex items-center gap-1 font-medium hover:underline"
			>
				{label}
				{sort.key == key && (sort.ascending ?
					<ArrowUpIcon className="size-3.5"/> :
					<ArrowDownIcon className="size-3.5"/>)}
			</button>
		</TableHead>
	)

	return (
		<div className="flex flex-col gap-6 p-6">
			<div className="grid gap-6 sm:grid-cols-2">
				<StatCard
					label="Active Schools"
					value={activeCount}
					description="Schools checked in to at least one imported tournament"
					color="blue"
				/>
				<StatCard
					label="Total Schools"
					value={schools.length}
					description="Every school from any imported tournament"
					color="violet"
				/>
			</div>

			<div className="relative max-w-sm">
				<SearchIcon
					className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/>
				<Input
					value={query}
					onChange={event => {
						setQuery(event.target.value)
						setPage(0)
					}}
					placeholder="Search schools"
					aria-label="Search schools"
					className="pl-8"
				/>
			</div>

			<div className="rounded-lg border">
				<Table>
					<TableHeader>
						<TableRow>
							{sortableHead("name", "School")}
							{sortableHead("tournamentCount", "Tournaments", "text-right")}
							{sortableHead("studentCount", "Students", "text-right")}
						</TableRow>
					</TableHeader>
					<TableBody>
						{visible.length == 0 ? (
							<TableRow>
								<TableCell colSpan={3} className="py-6 text-center text-muted-foreground">
									{schools.length == 0 ? "No schools yet. Import a tournament first." : "No schools match your search."}
								</TableCell>
							</TableRow>
						) : pageSchools.map(school => (
							<TableRow key={school.id}>
								<TableCell
									className={school.name == "" ? "italic text-muted-foreground" : "font-medium"}>
									{school.name || UNNAMED_SCHOOL}
								</TableCell>
								<TableCell className="text-right tabular-nums">{school.tournamentCount}</TableCell>
								<TableCell className="text-right tabular-nums">{school.studentCount}</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<p className="text-sm text-muted-foreground">
					{visible.length == 0 ?
						`Showing 0 of ${schools.length} schools.` :
						`Showing ${pageStart + 1}–${pageStart + pageSchools.length} of ${visible.length}` +
						(visible.length == schools.length ? " schools." : ` matching schools (${schools.length} total).`)}
					{" "}Counts cover every imported tournament.
				</p>
				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => setPage(currentPage - 1)}
						disabled={currentPage == 0}
					>
						<ChevronLeftIcon data-icon="inline-start"/>
						Previous
					</Button>
					<span className="text-sm tabular-nums">
						Page {currentPage + 1} of {pageCount}
					</span>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setPage(currentPage + 1)}
						disabled={currentPage >= pageCount - 1}
					>
						Next
						<ChevronRightIcon data-icon="inline-end"/>
					</Button>
				</div>
			</div>
		</div>
	)
}
