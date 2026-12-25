"use client"

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

// Rows per page, shared so every paged table matches.
export const PAGE_SIZE = 15

interface TablePagerProps {
	// Zero-based.
	page: number
	pageCount: number
	onPageChange: (page: number) => void
}

export function TablePager({page, pageCount, onPageChange}: TablePagerProps) {
	return (
		<div className="flex items-center gap-2">
			<Button
				variant="outline"
				size="sm"
				onClick={() => onPageChange(page - 1)}
				disabled={page == 0}
			>
				<ChevronLeftIcon data-icon="inline-start"/>
				Previous
			</Button>
			<span className="text-sm tabular-nums">
				Page {page + 1} of {pageCount}
			</span>
			<Button
				variant="outline"
				size="sm"
				onClick={() => onPageChange(page + 1)}
				disabled={page >= pageCount - 1}
			>
				Next
				<ChevronRightIcon data-icon="inline-end"/>
			</Button>
		</div>
	)
}
