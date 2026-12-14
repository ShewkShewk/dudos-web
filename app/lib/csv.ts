// Encodes rows as a CSV file: fields quoted where needed, CRLF line endings, and a leading BOM so
// Excel reads the file as UTF-8 and accented names display correctly.
export function toCsv(rows: string[][]): string {
	return "﻿" + rows.map(row => row.map(escapeCsvField).join(",")).join("\r\n") + "\r\n"
}

function escapeCsvField(value: string): string {
	if (/[",\r\n]/.test(value)) {
		return `"${value.replace(/"/g, '""')}"`
	}
	return value
}

// The headers for a CSV download. filename* carries the real name (tournament names can have accents);
// filename is an ASCII-only fallback for clients that don't support filename*.
export function csvDownloadHeaders(fileName: string): HeadersInit {
	const asciiFileName = fileName.replace(/[^\x20-\x7E]/g, "_").replace(/["\\]/g, "'")
	return {
		"Content-Type": "text/csv; charset=utf-8",
		"Content-Disposition": `attachment; filename="${asciiFileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
	}
}

// Today's date in Central time, as YYYY-MM-DD, for CSV file names.
export function centralDate(): string {
	return new Intl.DateTimeFormat("en-CA", {timeZone: "America/Chicago"}).format(new Date())
}
