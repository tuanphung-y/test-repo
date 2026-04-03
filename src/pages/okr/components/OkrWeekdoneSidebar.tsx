import { usePathname, useRouter } from "@admin-dashboard/router/hooks";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import { useMemo } from "react";

const MENU_LINKS = [
	{ label: "Overview", to: "/okr/overview" },
	{ label: "Goal tree", to: "/okr/tree" },
	{ label: "Departments", to: "/okr/departments" },
	{ label: "Members", to: "/okr/members" },
	{ label: "Analytics", to: "/okr/analytics" },
	{ label: "Scorecard", to: "/okr/scorecard" },
	{ label: "Key results", to: "/okr/key-results" },
	{ label: "Check-in", to: "/okr/check-ins" },
] as const;

export default function OkrWeekdoneSidebar() {
	const pathname = usePathname();
	const { push } = useRouter();
	const { departments, users, currentUserId } = useOKRSpaceStore((s) => ({
		departments: s.departments,
		users: s.users,
		currentUserId: s.currentUserId,
	}));

	const currentUser = useMemo(
		() => users.find((u) => u.id === currentUserId) ?? users[0],
		[users, currentUserId],
	);

	return (
		<aside className="flex h-full w-[230px] flex-col border-r border-gray-200 bg-white">
			<div className="border-b border-gray-100 px-4 py-3">
				<div className="flex items-center gap-2">
					<div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
						{(currentUser?.name ?? "U")
							.split(" ")
							.slice(0, 2)
							.map((x) => x[0])
							.join("")}
					</div>
					<div className="min-w-0">
						<div className="truncate text-sm font-semibold text-gray-800">
							{currentUser?.name ?? "User"}
						</div>
						<div className="text-[11px] text-gray-400">Company reports</div>
					</div>
				</div>
			</div>

			<nav className="flex-1 space-y-1 px-3 py-3" aria-label="OKR navigation">
				{MENU_LINKS.map((item) => {
					const active = pathname.startsWith(item.to);
					return (
						<button
							key={item.to}
							type="button"
							onClick={() => push(item.to)}
							className={`flex w-full items-center rounded-full px-4 py-2 text-left text-sm font-medium transition ${
								active
									? "bg-[#E0F5EA] text-emerald-700 shadow-sm"
									: "text-gray-700 hover:bg-gray-50"
							}`}
						>
							<span className="truncate">{item.label}</span>
						</button>
					);
				})}
			</nav>
		</aside>
	);
}

