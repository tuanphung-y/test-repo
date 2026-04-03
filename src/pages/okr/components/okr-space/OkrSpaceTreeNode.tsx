import { BASE_GOAL_GREEN, OKR_TREE_BORDER_HAIRLINE } from "@admin-dashboard/pages/okr/base-goal-theme";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import { CaretDownOutlined, CaretRightOutlined } from "@ant-design/icons";
import { Progress, Tag } from "antd";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import type { Objective, User, Department } from "#admin-dashboard/okr-space";
import OkrSpaceStatusBadge from "./OkrSpaceStatusBadge";

function ownerLabel(
	obj: Objective,
	users: User[],
	departments: Department[],
): string {
	if (obj.ownerType === "user") {
		return users.find((u) => u.id === obj.ownerId)?.name ?? obj.ownerId;
	}
	return departments.find((d) => d.id === obj.ownerId)?.name ?? obj.ownerId;
}

const LEVEL_ICON: Record<Objective["level"], string> = {
	company: "🏢",
	department: "🏛️",
	individual: "👤",
};

type Props = {
	objective: Objective;
	depth: number;
	/** Khi có, chỉ render con nằm trong tập đang hiển thị (lọc cây). */
	visibleIds?: Set<string>;
};

export default function OkrSpaceTreeNode({ objective, depth, visibleIds }: Props) {
	const getChildObjectives = useOKRSpaceStore((s) => s.getChildObjectives);
	const users = useOKRSpaceStore((s) => s.users);
	const departments = useOKRSpaceStore((s) => s.departments);
	const children = useMemo(() => {
		const raw = getChildObjectives(objective.id);
		const ordered =
			objective.childIds.length > 0
				? (objective.childIds
						.map((id) => raw.find((o) => o.id === id))
						.filter(Boolean) as Objective[])
				: raw;
		if (!visibleIds) return ordered;
		return ordered.filter((c) => visibleIds.has(c.id));
	}, [getChildObjectives, objective.childIds, objective.id, visibleIds]);
	const [open, setOpen] = useState(true);

	const accent =
		depth === 0 ? BASE_GOAL_GREEN : depth === 1 ? `${BASE_GOAL_GREEN}aa` : OKR_TREE_BORDER_HAIRLINE;

	const owner = ownerLabel(objective, users, departments);

	return (
		<div
			className="rounded-xl border bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
			style={{
				borderColor: OKR_TREE_BORDER_HAIRLINE,
				borderLeftWidth: 3,
				borderLeftStyle: "solid",
				borderLeftColor: accent,
			}}
		>
			<div className="flex items-start gap-2">
				{children.length > 0 ? (
					<button
						type="button"
						className="mt-0.5 text-gray-500 hover:text-gray-800"
						aria-expanded={open}
						aria-label={open ? "Thu gọn nhánh" : "Mở nhánh"}
						onClick={() => setOpen((v) => !v)}
					>
						{open ? <CaretDownOutlined /> : <CaretRightOutlined />}
					</button>
				) : (
					<span className="inline-block w-4" aria-hidden />
				)}
				<div className="min-w-0 flex-1">
					<div className="flex flex-wrap items-center gap-2">
						<span className="text-lg" aria-hidden>
							{LEVEL_ICON[objective.level]}
						</span>
						<Link
							to={`/okr/objective/${objective.id}`}
							className="font-semibold text-gray-900 underline-offset-2 hover:text-[#009a76] hover:underline"
						>
							<span className="line-clamp-2">{objective.title}</span>
						</Link>
						<OkrSpaceStatusBadge status={objective.status} />
						<Tag className="!m-0">{objective.period}</Tag>
					</div>
					<p className="mt-1 text-xs text-gray-500">Owner: {owner}</p>
					<div className="mt-2 flex flex-wrap items-center gap-3">
						<Progress
							percent={objective.progress}
							size="small"
							className="m-0 min-w-[120px] max-w-md flex-1 [&_.ant-progress-text]:!text-xs"
						/>
						<span className="text-sm font-semibold tabular-nums text-gray-800">
							{objective.progress}%
						</span>
					</div>
					<div className="mt-2 flex flex-wrap gap-1">
						{objective.keyResults.slice(0, 5).map((kr) => (
							<Tag key={kr.id} className="!m-0 max-w-[220px] truncate text-[11px]">
								{kr.title} · {kr.progress}%
							</Tag>
						))}
					</div>
				</div>
			</div>
			{open && children.length > 0 ? (
				<div className="mt-4 space-y-3 border-l-2 border-dashed border-gray-200 pl-4">
					{children.map((c) => (
						<OkrSpaceTreeNode key={c.id} objective={c} depth={depth + 1} />
					))}
				</div>
			) : null}
		</div>
	);
}
