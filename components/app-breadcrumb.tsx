"use client"

import { usePathname } from "next/navigation";
import { data } from "@/components/app-sidebar";
import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator
} from "@/components/ui/breadcrumb";

// True for the item's own page and anything nested under it, e.g. /schools/123 for /schools.
function isWithin(pathname: string, url: string) {
	return pathname == url || pathname.startsWith(`${url}/`)
}

// Shows the sidebar location of the current page, e.g. "Tournament Tools / Pairings".
export function AppBreadcrumb() {
	const path = usePathname()
	// Student pages have no nav entry of their own; they are reached through Schools.
	const pathname = isWithin(path, "/students") ? "/schools" : path
	const section = data.navMain.find(section => section.items.some(item => isWithin(pathname, item.url)))
	const page = section?.items.find(item => isWithin(pathname, item.url))

	return (
		<Breadcrumb>
			<BreadcrumbList>
				{section && page ? (
					<>
						<BreadcrumbItem className="hidden md:block">
							{section.title}
						</BreadcrumbItem>
						<BreadcrumbSeparator className="hidden md:block">/</BreadcrumbSeparator>
						<BreadcrumbItem>
							<BreadcrumbPage>{page.title}</BreadcrumbPage>
						</BreadcrumbItem>
					</>
				) : (
					<BreadcrumbItem>
						<BreadcrumbPage>dudOS</BreadcrumbPage>
					</BreadcrumbItem>
				)}
			</BreadcrumbList>
		</Breadcrumb>
	)
}
