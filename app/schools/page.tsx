import { GetSchools } from "@/app/lib/client";
import { SchoolsDirectory } from "@/app/schools/schools-directory";

export default async function Page() {
	const schools = await GetSchools()
	return <SchoolsDirectory schools={schools}/>
}
