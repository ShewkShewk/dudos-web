"use client"

import * as React from "react"

import { NavMain } from "@/components/nav-main"
import { NavProjects } from "@/components/nav-projects"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar"
import {
	TerminalSquareIcon,
	BotIcon,
	LifeBuoyIcon,
	SendIcon,
	FrameIcon,
	PieChartIcon,
	MapIcon,
	TerminalIcon,
	Building2Icon
} from "lucide-react"

export const data = {
	navMain: [
		{
			title: "Admin",
			url: "/",
			icon: (
				<TerminalSquareIcon
				/>
			),
			isActive: true,
			items: [
				{
					title: "Tournaments",
					url: "/tournaments/load",
				},
			],
		},
		{
			title: "Tournament Tools",
			url: "#",
			icon: (
				<BotIcon
				/>
			),
			items: [
				{
					title: "Pairings",
					url: "/tournaments/pairings",
				},
				{
					title: "School Check-Ins",
					url: "/tournaments/schools"
				},
				{
					title: "Counts By Events",
					url: "/tournaments/counts"
				},
				{
					title: "Awards",
					url: "/tournaments/awards"
				},
				{
					title: "Active Students",
					url: "/tournaments/active-students"
				}
			],
		},
		{
			title: "Org Tools",
			url: "#",
			icon: (
				<Building2Icon
				/>
			),
			items: [
				{
					title: "School Search",
					url: "/schools",
				},
				{
					title: "Student Search",
					url: "/students",
				},
				{
					title: "Student Participation",
					url: "/reports/student-participation"
				}
			],
		},
	],
	navSecondary: [
		{
			title: "Support",
			url: "#",
			icon: (
				<LifeBuoyIcon
				/>
			),
		},
		{
			title: "Feedback",
			url: "#",
			icon: (
				<SendIcon
				/>
			),
		},
	],
	projects: [
		{
			name: "Design Engineering",
			url: "#",
			icon: (
				<FrameIcon
				/>
			),
		},
		{
			name: "Sales & Marketing",
			url: "#",
			icon: (
				<PieChartIcon
				/>
			),
		},
		{
			name: "Travel",
			url: "#",
			icon: (
				<MapIcon
				/>
			),
		},
	],
}

export function AppSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
	return (
		<Sidebar variant="inset" {...props}>
			<SidebarHeader>
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton size="lg" asChild>
							<a href="#">
								<div
									className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
									<TerminalIcon className="size-4"/>
								</div>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-medium">dudOS</span>
									<span className="truncate text-xs">Dallas Urban Debate Alliance</span>
								</div>
							</a>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarHeader>
			<SidebarContent>
				<NavMain items={data.navMain}/>
			</SidebarContent>
			<SidebarFooter>
				<NavUser user={props.user}/>
			</SidebarFooter>
		</Sidebar>
	)
}
