import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const colorClasses = {
	blue: "border-blue-200/60 from-blue-500 via-sky-400 to-cyan-300 shadow-blue-500/20 hover:shadow-blue-500/30",
	violet: "border-violet-200/60 from-violet-500 via-fuchsia-500 to-pink-400 shadow-fuchsia-500/20 hover:shadow-fuchsia-500/30",
}

// A large gradient card showing a single number, e.g. on the landing page dashboard.
export function StatCard({
							 label,
							 value,
							 description,
							 color,
						 }: {
	label: string
	value: React.ReactNode
	description: string
	color: keyof typeof colorClasses
}) {
	return (
		<Card
			className={cn("group relative overflow-hidden bg-gradient-to-br text-white shadow-xl transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl", colorClasses[color])}>
			<div
				className="absolute -right-10 -top-10 size-32 rounded-full bg-white/20 blur-2xl transition-transform duration-300 group-hover:scale-125"/>
			<div className="absolute bottom-0 left-0 h-1 w-full bg-white/30"/>
			<CardHeader className="relative">
				<CardDescription className="font-medium text-white/80">
					{label}
				</CardDescription>
				<CardTitle className="text-5xl font-bold tracking-tight tabular-nums">
					{value}
				</CardTitle>
				<p className="text-sm text-white/75">
					{description}
				</p>
			</CardHeader>
		</Card>
	)
}
