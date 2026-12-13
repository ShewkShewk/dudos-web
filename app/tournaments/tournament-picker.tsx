import { Tournament } from "@/app/lib/domain";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList
} from "@/components/ui/combobox";

interface TournamentPickerProps {
	tournaments: Tournament[]
	value: Tournament | null
	tournamentSetter: (tournament: Tournament | null) => void
}

export function TournamentPicker({tournaments, value, tournamentSetter}: TournamentPickerProps) {
	return (
		<Combobox items={tournaments}
		          value={value}
		          itemToStringLabel={(tournament: Tournament) => {
					  return tournament.name;
				  }}
		          // The tournament list is re-fetched after every import, so compare by id, not reference.
		          isItemEqualToValue={(item: Tournament, selected: Tournament) => item.id == selected.id}
		          onValueChange={tournamentSetter}>
			<ComboboxInput placeholder="Select a Tournament"/>
			<ComboboxContent>
				<ComboboxEmpty>No tournaments loaded.</ComboboxEmpty>
				<ComboboxList>
					{(tournament: Tournament) => (
						<ComboboxItem key={tournament.id} value={tournament}>
							{tournament.name}
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	)
}
