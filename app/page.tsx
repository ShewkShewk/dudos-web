import { GetSummary } from "@/app/lib/client";
import { StatCard } from "@/components/stat-card";

export default async function Page() {
	const summary = await GetSummary()
	return (
		<div className="grid gap-6 p-6 sm:grid-cols-2">
			<StatCard
				label="Tournament Count"
				value={summary.tournamentCount}
				description="Total tournaments currently tracked"
				color="blue"
			/>
			<StatCard
				label="Round Count"
				value={summary.roundCount}
				description="Total rounds imported across tournaments"
				color="violet"
			/>
		</div>
	)
}
