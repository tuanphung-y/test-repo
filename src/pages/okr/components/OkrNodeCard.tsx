import {
	BASE_GOAL_GREEN,
	OKR_TREE_BORDER_HAIRLINE,
	OKR_TREE_CARD_BORDER,
	OKR_TREE_CARD_HEIGHT_PX,
	OKR_TREE_CARD_WIDTH_PX,
	OKR_TREE_TEXT_PRIMARY,
	OKR_TREE_TEXT_SECONDARY,
} from "@admin-dashboard/pages/okr/base-goal-theme";
import { useOkrUiStore } from "@admin-dashboard/store/okrUiStore";
import { Progress, Tag, Typography } from "antd";
import type { Objective } from "#admin-dashboard/okr-space";
import OkrSpaceStatusBadge from "./okr-space/OkrSpaceStatusBadge";

const { Text } = Typography;

type Props = {
	objective: Objective;
	ownerName: string;
	childCount: number;
	expanded: boolean;
	onToggleExpand: () => void;
	variant?: "default" | "root";
};

export default function OkrNodeCard({
	objective,
	ownerName,
	childCount,
	expanded,
	onToggleExpand,
	variant = "default",
}: Props) {
	const setDrawerObjectiveId = useOkrUiStore((s) => s.setTreeDrawerObjectiveId);
	const isRoot = variant === "root";
	const pctLabel = `${objective.progress}%`;

	const titleColor = isRoot ? "#ffffff" : OKR_TREE_TEXT_PRIMARY;
	const subColor = isRoot ? "rgba(255,255,255,0.82)" : OKR_TREE_TEXT_SECONDARY;
	const barTrail = isRoot ? "rgba(255,255,255,0.2)" : "rgba(15,23,42,0.06)";

	const borderColor = isRoot ? "rgba(255,255,255,0.28)" : OKR_TREE_CARD_BORDER;

	return (
		<div
			role="button"
			tabIndex={0}
			className={`box-border flex cursor-pointer overflow-hidden rounded-lg transition-[box-shadow] duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
				isRoot
					? "hover:shadow-[0_4px_14px_rgba(0,0,0,0.12)]"
					: "bg-white hover:shadow-[0_2px_8px_rgba(15,23,42,0.06)]"
			}`}
			style={{
				width: OKR_TREE_CARD_WIDTH_PX,
				minWidth: OKR_TREE_CARD_WIDTH_PX,
				maxWidth: OKR_TREE_CARD_WIDTH_PX,
				height: OKR_TREE_CARD_HEIGHT_PX,
				minHeight: OKR_TREE_CARD_HEIGHT_PX,
				maxHeight: OKR_TREE_CARD_HEIGHT_PX,
				border: `1px solid ${borderColor}`,
				backgroundColor: isRoot ? BASE_GOAL_GREEN : "#ffffff",
				boxShadow: isRoot ? "0 1px 3px rgba(0,0,0,0.08)" : "0 1px 2px rgba(15,23,42,0.04)",
				outlineColor: BASE_GOAL_GREEN,
			}}
			onClick={() => setDrawerObjectiveId(objective.id)}
			onKeyDown={(e) => {
				if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					setDrawerObjectiveId(objective.id);
				}
			}}
		>
			<div
				className="w-[3px] shrink-0 self-stretch"
				style={{ backgroundColor: isRoot ? "rgba(255,255,255,0.4)" : BASE_GOAL_GREEN }}
				aria-hidden
			/>
			<div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden px-2.5 py-2">
				<div className="mb-1 flex flex-wrap items-center gap-1.5">
					<OkrSpaceStatusBadge status={objective.status} />
					<Tag className="!m-0 !text-[11px]">{objective.level}</Tag>
					{objective.visibility !== "public" ? (
						<Tag className="!m-0 !text-[11px]">🔒</Tag>
					) : (
						<Tag className="!m-0 !text-[11px]">🌐</Tag>
					)}
				</div>
				<Text strong className="line-clamp-2 block min-h-0 text-[12px] font-semibold leading-snug" style={{ color: titleColor }}>
					{objective.title}
				</Text>
				<Text className="mt-0.5 block truncate text-[10px] leading-tight" style={{ color: subColor }}>
					{ownerName} · {objective.keyResults.length} KR
				</Text>
				<div className="mt-1.5 shrink-0">
					<div className="mb-0.5 flex justify-end">
						<span className="text-[11px] font-semibold tabular-nums" style={{ color: titleColor }}>
							{pctLabel}
						</span>
					</div>
					<Progress
						percent={objective.progress}
						showInfo={false}
						size="small"
						strokeColor={isRoot ? "rgba(255,255,255,0.95)" : BASE_GOAL_GREEN}
						trailColor={barTrail}
						className="mb-0 [&_.ant-progress-inner]:!h-1 [&_.ant-progress-inner]:!rounded-full [&_.ant-progress-bg]:!rounded-full"
					/>
				</div>
				<div
					className="mt-auto flex min-h-[34px] shrink-0 items-center justify-between gap-1.5 border-t border-solid pt-1.5"
					style={{
						borderTopColor: isRoot ? "rgba(255,255,255,0.2)" : OKR_TREE_BORDER_HAIRLINE,
					}}
				>
					<div className="flex min-w-0 flex-1 items-center gap-1.5">
						<Text className="truncate text-[11px]" style={{ color: subColor }}>
							{objective.period}
						</Text>
					</div>
					<div className="flex shrink-0 items-center gap-1">
						{childCount > 0 ? (
							<button
								type="button"
								className={`rounded px-1.5 py-0.5 text-[10px] font-medium tabular-nums ${isRoot ? "hover:bg-white/10" : "hover:bg-black/[0.04]"}`}
								style={{ color: isRoot ? "#fff" : OKR_TREE_TEXT_SECONDARY }}
								onClick={(e) => {
									e.stopPropagation();
									onToggleExpand();
								}}
							>
								{childCount}
								<span className="opacity-80">{expanded ? "▾" : "▸"}</span>
							</button>
						) : null}
					</div>
				</div>
			</div>
		</div>
	);
}
