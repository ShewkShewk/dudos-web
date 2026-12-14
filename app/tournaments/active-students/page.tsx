import { ActiveStudentsView } from "@/app/tournaments/active-students/active-students-view";

// The district id sync runs as a server action on this page, and a sync can take minutes. A server
// action gets its page's time limit, which can only be set from a server file like this one.
export const maxDuration = 300

export default function Page() {
	return <ActiveStudentsView/>
}
