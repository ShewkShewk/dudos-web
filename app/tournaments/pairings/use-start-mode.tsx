"use client"

import { useCallback, useState } from "react";

// Whether the Start column is shown. Off until turned on, then remembered per user and tournament in
// this browser. It only prevents accidental starts; it is not an access check.
function storageKey(userEmail: string, tournamentId: number) {
	return `dudos:pairings:start-mode:${userEmail}:${tournamentId}`
}

function loadStartMode(key: string) {
	try {
		return window.localStorage.getItem(key) === "on"
	} catch {
		return false
	}
}

// Reads storage once, on mount: TournamentTool remounts the tool when another tournament is picked.
export function useStartMode(userEmail: string, tournamentId: number) {
	const key = storageKey(userEmail, tournamentId)
	const [startMode, setStartMode] = useState(() => loadStartMode(key))

	const changeStartMode = useCallback((on: boolean) => {
		setStartMode(on)
		try {
			if (on) {
				window.localStorage.setItem(key, "on")
			} else {
				window.localStorage.removeItem(key)
			}
		} catch {
			// Storage can be unavailable (private windows, blocked site data); the switch still works for this visit.
		}
	}, [key])

	return {startMode, changeStartMode}
}
