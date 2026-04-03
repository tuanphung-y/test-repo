import { usePathname, useRouter } from "@admin-dashboard/router/hooks";
import { BASE_GOAL_GREEN } from "@admin-dashboard/pages/okr/base-goal-theme";
import clsx from "clsx";

const LINKS = [
	{ to: "/okr/overview", label: "Overview" },
	{ to: "/okr/tree", label: "Hierarchy" },
	{ to: "/okr/tree?view=tree", label: "Tree" },
	{ to: "/okr/departments", label: "Initiatives" },
	{ to: "/okr/analytics", label: "Updates" },
] as const;

export default function OkrSpaceSubNav() {
	const pathname = usePathname();
	const { push } = useRouter();
	const p = pathname.replace(/\/+$/, "") || "/";

	return (
		<nav
			className="mb-3 flex flex-wrap gap-1 border-b border-gray-200 pb-2"
			aria-label="OKR·Space"
		>
			{LINKS.map(({ to, label }) => {
				const active = p === to || (to !== "/okr/overview" && p.startsWith(to));
				return (
					<button
						key={to}
						type="button"
						onClick={() => push(to)}
						className={clsx(
							"rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
							active
								? "text-white shadow-sm"
								: "text-gray-600 hover:bg-gray-100",
						)}
						style={
							active
								? { backgroundColor: BASE_GOAL_GREEN }
								: undefined
						}
					>
						{label}
					</button>
				);
			})}
		</nav>
	);
}
