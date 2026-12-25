import { TournamentParticipationEntry } from "@/app/lib/domain";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// Tournaments are shown in the backend's order: start date, oldest first, with undated ones last.
export function StudentTournamentsTable({tournaments}: { tournaments: TournamentParticipationEntry[] }) {
	return (
		<div className="rounded-lg border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Tournament</TableHead>
						<TableHead>Status</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{tournaments.length == 0 ? (
						<TableRow>
							<TableCell colSpan={2} className="py-6 text-center text-muted-foreground">
								No tournaments for this student.
							</TableCell>
						</TableRow>
					) : tournaments.map(tournament => (
						<TableRow key={tournament.tournamentId}>
							<TableCell className="font-medium">
								{tournament.tournamentName || "(Unnamed tournament)"}
							</TableCell>
							<TableCell className={tournament.active ? undefined : "text-muted-foreground"}>
								{tournament.active ? "Active" : "Inactive"}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	)
}
