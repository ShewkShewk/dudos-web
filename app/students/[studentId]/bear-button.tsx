"use client"

import { useTransition } from "react";
import { toast } from "sonner";
import { setBearGivenAction } from "@/app/students/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BearButtonProps {
	studentId: number
	bearGiven: boolean
}

export function BearButton({studentId, bearGiven}: BearButtonProps) {
	// Stays pending until the page has re-rendered with the saved value.
	const [saving, startSaving] = useTransition()

	const save = () => startSaving(async () => {
		try {
			await setBearGivenAction(studentId, !bearGiven)
			toast.success(bearGiven ? "Bear revoked" : "Bear given", {position: "top-center"})
		} catch {
			toast.error(bearGiven ? "Failed to revoke bear" : "Failed to give bear", {position: "top-center"})
		}
	})

	const label = bearGiven ? "🥷 Revoke Bear" : "🧸 Give Bear"
	const savingLabel = bearGiven ? "Revoking Bear..." : "Giving Bear..."

	return (
		<Button
			size="lg"
			className={cn("mx-auto mt-2 cursor-pointer text-white",
				bearGiven ? "bg-red-600 hover:bg-red-700" : "bg-blue-600 hover:bg-blue-700")}
			disabled={saving}
			onClick={save}
		>
			{saving ? savingLabel : label}
		</Button>
	)
}
