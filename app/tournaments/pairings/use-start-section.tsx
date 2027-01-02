"use client"

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { SectionPairing } from "@/app/lib/domain";
import { startSectionAction, StartSectionResult } from "@/app/tournaments/actions";

const startErrors: Record<Extract<StartSectionResult, { ok: false }>["reason"], string> = {
	tabroom: "Tabroom didn't accept the start. Some judges may not be started.",
	notFound: "Section not found. Refresh and try again.",
	judges: "Not every judge could be started. Check that each one has a linked Tabroom account.",
	failed: "Failed to start the section",
}

function judgeKey(sectionId: number, judgeId: number) {
	return `${sectionId}:${judgeId}`
}

// Starts sections in Tabroom. The pairings don't show a start until the next import, so the judges
// started here are remembered and withStartedJudges applies them on top of the fetched pairings.
// They are kept per judge so that a judge swapped in later still shows as not started.
export function useStartSection() {
	const [startingSections, setStartingSections] = useState<ReadonlySet<number>>(new Set())
	const [startedJudges, setStartedJudges] = useState<ReadonlySet<string>>(new Set())

	const startSection = useCallback(async ({sectionId, room, judges}: SectionPairing) => {
		setStartingSections(prev => new Set(prev).add(sectionId))
		try {
			const result = await startSectionAction(sectionId)
			if (result.ok) {
				setStartedJudges(prev => new Set([...prev, ...(judges ?? []).map(judge => judgeKey(sectionId, judge.id))]))
				toast.success(room == null ? "Section started" : `Room ${room} started`, {position: "top-center"})
			} else {
				toast.error(startErrors[result.reason], {position: "top-center"})
			}
		} catch {
			toast.error(startErrors.failed, {position: "top-center"})
		} finally {
			setStartingSections(prev => {
				const next = new Set(prev)
				next.delete(sectionId)
				return next
			})
		}
	}, [])

	const withStartedJudges = useCallback((pairing: SectionPairing): SectionPairing => ({
		...pairing,
		judges: pairing.judges?.map(judge => ({
			...judge,
			started: judge.started || startedJudges.has(judgeKey(pairing.sectionId, judge.id)),
		})),
	}), [startedJudges])

	return {startingSections, startSection, withStartedJudges}
}
