import {
	BASE_GOAL_GREEN,
	OKR_TREE_CANVAS_BG,
	OKR_TREE_CARD_BORDER,
	OKR_TREE_CARD_WIDTH_PX,
	OKR_TREE_LINE_COLOR,
	OKR_TREE_NODE_BORDER,
	OKR_TREE_TEXT_SECONDARY,
} from "@admin-dashboard/pages/okr/base-goal-theme";
import {
	CompressOutlined,
	ExpandOutlined,
} from "@ant-design/icons";
import { useOkrUiStore } from "@admin-dashboard/store/okrUiStore";
import { Button, Empty, Space, Typography } from "antd";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Tree, TreeNode } from "react-organizational-chart";
import styled from "styled-components";
import type { Department, Objective, User } from "#admin-dashboard/okr-space";
import OkrNodeCard from "./OkrNodeCard";

const { Text } = Typography;

/** Khóa đúng bề ngang thẻ — tránh flex:auto của org-chart làm cột lệch */
function TreeLabelSlot({ children }: { children: ReactNode }) {
	return (
		<div
			className="okr-tree-label-slot shrink-0"
			style={{
				width: OKR_TREE_CARD_WIDTH_PX,
				maxWidth: OKR_TREE_CARD_WIDTH_PX,
				marginLeft: "auto",
				marginRight: "auto",
			}}
		>
			{children}
		</div>
	);
}

type Props = {
	objectives: Objective[];
	users: User[];
	departments: Department[];
	cycleLabel?: string;
};

function buildRoots(all: Objective[]): Objective[] {
	const ids = new Set(all.map((o) => o.id));
	return all.filter((o) => !o.parentId || !ids.has(o.parentId));
}

function countChildren(all: Objective[], parentId: string): number {
	return all.filter((o) => o.parentId === parentId).length;
}

function SubTree({
	parentId,
	all,
	expandedIds,
	toggleExpand,
	users,
	departments,
}: {
	parentId: string;
	all: Objective[];
	expandedIds: Set<string>;
	toggleExpand: (id: string) => void;
	users: User[];
	departments: Department[];
}) {
	const children = all.filter((o) => o.parentId === parentId);
	if (!children.length) return null;
	if (!expandedIds.has(parentId)) return null;
	return (
		<>
			{children.map((obj) => {
				const n = countChildren(all, obj.id);
				const ownerName =
					obj.ownerType === "user"
						? (users.find((u) => u.id === obj.ownerId)?.name ?? obj.ownerId)
						: (departments.find((d) => d.id === obj.ownerId)?.name ?? obj.ownerId);
				return (
					<TreeNode
						key={obj.id}
						label={
							<TreeLabelSlot>
								<OkrNodeCard
									objective={obj}
									ownerName={ownerName}
									childCount={n}
									expanded={expandedIds.has(obj.id)}
									onToggleExpand={() => toggleExpand(obj.id)}
									variant="default"
								/>
							</TreeLabelSlot>
						}
					>
						<SubTree
							parentId={obj.id}
							all={all}
							expandedIds={expandedIds}
							toggleExpand={toggleExpand}
							users={users}
							departments={departments}
						/>
					</TreeNode>
				);
			})}
		</>
	);
}

export default function OkrTreeCanvas({ objectives, users, departments, cycleLabel }: Props) {
	const roots = useMemo(() => buildRoots(objectives), [objectives]);
	const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());

	useEffect(() => {
		setExpandedIds(new Set(objectives.map((o) => o.id)));
	}, [objectives]);

	const toggleExpand = useCallback((id: string) => {
		setExpandedIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}, []);

	const expandAll = useCallback(() => {
		setExpandedIds(new Set(objectives.map((o) => o.id)));
	}, [objectives]);

	const collapseToRoots = useCallback(() => {
		setExpandedIds(new Set(roots.map((r) => r.id)));
	}, [roots]);

	const lineColor = OKR_TREE_LINE_COLOR;
	const mapLabel = cycleLabel ?? "OKR";

	const toolbarBorder = { borderBottom: `1px solid ${OKR_TREE_NODE_BORDER}` };

	if (objectives.length === 0) {
		return (
			<div className="flex min-h-[min(70vh,480px)] flex-1 flex-col bg-white">
				<div className="flex flex-wrap items-center justify-between gap-1 bg-white px-2 py-1.5" style={toolbarBorder}>
					<span className="text-xs font-semibold uppercase tracking-wide text-[#777]">Cây mục tiêu</span>
				</div>
				<div
					className="flex flex-1 flex-col items-center justify-center gap-4 p-8"
					style={{ backgroundColor: OKR_TREE_CANVAS_BG }}
				>
					<Empty
						image={Empty.PRESENTED_IMAGE_SIMPLE}
						description={
							<span className="max-w-sm text-center text-sm" style={{ color: "#555" }}>
								Không có mục tiêu trong phạm vi đang chọn. Thử đổi chu kỳ, OKR/KPI, đơn vị bên trái hoặc bộ lọc
								sức khỏe.
							</span>
						}
					/>
					<Space wrap>
						<Button
							type="primary"
							className="okr-base-goal-empty-cta"
							onClick={() => useOkrUiStore.getState().setCreateModalOpen(true)}
						>
							Tạo mục tiêu mới
						</Button>
						<Button onClick={() => useOkrUiStore.getState().setActiveCycleId("all")}>
							Xem tất cả chu kỳ
						</Button>
					</Space>
					<style>{`
						.okr-base-goal-empty-cta {
							background-color: ${BASE_GOAL_GREEN} !important;
							border-color: ${BASE_GOAL_GREEN} !important;
						}
					`}</style>
				</div>
			</div>
		);
	}

	return (
		<div className="relative flex min-h-[min(72vh,640px)] flex-1 flex-col bg-white">
			<div className="flex flex-wrap items-center justify-between gap-2 bg-white px-3 py-2" style={toolbarBorder}>
				<div className="flex flex-wrap items-center gap-2">
					<span className="text-xs font-semibold uppercase tracking-wide text-[#777]">Cây mục tiêu</span>
					<Text className="text-xs text-[#777]">
						Cuộn thanh kéo hoặc bánh xe để xem cây · Chọn thẻ để xem chi tiết
					</Text>
				</div>
				<Space size="small" wrap>
					<Button size="small" icon={<ExpandOutlined />} onClick={expandAll}>
						Mở hết
					</Button>
					<Button size="small" icon={<CompressOutlined />} onClick={collapseToRoots}>
						Thu gọn
					</Button>
					<Text className="text-xs tabular-nums text-[#777]">{objectives.length} mục tiêu</Text>
				</Space>
			</div>

			<div
				className="relative min-h-0 flex-1"
				style={{ maxHeight: "min(78vh, 720px)", backgroundColor: OKR_TREE_CANVAS_BG }}
			>
				<div className="h-full w-full overflow-auto overscroll-contain p-4 sm:p-6">
					<StyledTree onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
						<Tree
							lineWidth="1.5px"
							lineHeight="28px"
							lineColor={lineColor}
							lineBorderRadius="6px"
							nodePadding="14px"
							label={
								<TreeLabelSlot>
									<div
										className="rounded-lg bg-white px-3 py-1.5 text-center text-[11px] font-medium"
										style={{
											border: `1px solid ${OKR_TREE_CARD_BORDER}`,
											color: OKR_TREE_TEXT_SECONDARY,
											boxShadow: "0 1px 2px rgba(15,23,42,0.04)",
										}}
									>
										{mapLabel}
									</div>
								</TreeLabelSlot>
							}
						>
							{roots.map((root) => {
								const n = countChildren(objectives, root.id);
								const ownerName =
									root.ownerType === "user"
										? (users.find((u) => u.id === root.ownerId)?.name ?? root.ownerId)
										: (departments.find((d) => d.id === root.ownerId)?.name ?? root.ownerId);
								return (
									<TreeNode
										key={root.id}
										label={
											<TreeLabelSlot>
												<OkrNodeCard
													objective={root}
													ownerName={ownerName}
													childCount={n}
													expanded={expandedIds.has(root.id)}
													onToggleExpand={() => toggleExpand(root.id)}
													variant={roots.length === 1 ? "root" : "default"}
												/>
											</TreeLabelSlot>
										}
									>
										<SubTree
											parentId={root.id}
											all={objectives}
											expandedIds={expandedIds}
											toggleExpand={toggleExpand}
											users={users}
											departments={departments}
										/>
									</TreeNode>
								);
							})}
						</Tree>
					</StyledTree>
				</div>
			</div>
		</div>
	);
}

const StyledTree = styled.div`
	& .rst__line {
		stroke-dasharray: none;
	}
	/* react-organizational-chart: mặc định li { flex: auto } khiến khối kéo giãn không đều */
	& li {
		flex: 0 0 auto !important;
		display: flex !important;
		flex-direction: column;
		align-items: center;
	}
	& ul {
		justify-content: center !important;
		align-items: flex-start !important;
		gap: 14px !important;
	}
	& .okr-tree-label-slot {
		box-sizing: border-box;
	}
`;
