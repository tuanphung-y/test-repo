import { useOkrUiStore } from "@admin-dashboard/store/okrUiStore";
import { BASE_GOAL_GREEN } from "@admin-dashboard/pages/okr/base-goal-theme";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import {
	Avatar,
	Button,
	Descriptions,
	Drawer,
	Empty,
	List,
	Progress,
	Space,
	Tabs,
	Tag,
	Typography,
} from "antd";
import { Link } from "react-router";
import { shallow } from "zustand/shallow";

const { Text, Title } = Typography;

const VIS_LABEL: Record<string, string> = {
	private: "Private",
	department: "Department",
	company: "Company",
	public: "Public",
};

export default function OkrObjectiveDrawer() {
	const objectiveId = useOkrUiStore((s) => s.treeDrawerObjectiveId);
	const setId = useOkrUiStore((s) => s.setTreeDrawerObjectiveId);

	const { objectives, users, departments, canViewObjective } = useOKRSpaceStore(
		(s) => ({
			objectives: s.objectives,
			users: s.users,
			departments: s.departments,
			canViewObjective: s.canViewObjective,
		}),
		shallow,
	);

	const objective = objectiveId ? objectives.find((o) => o.id === objectiveId) : undefined;
	const visible = objective ? canViewObjective(objective) : false;

	const ownerName = (() => {
		if (!objective) return "";
		if (objective.ownerType === "user") {
			return users.find((u) => u.id === objective.ownerId)?.name ?? objective.ownerId;
		}
		return departments.find((d) => d.id === objective.ownerId)?.name ?? objective.ownerId;
	})();

	return (
		<Drawer
			title={null}
			placement="right"
			rootClassName="okr-base-goal-shell"
			width={
				typeof window !== "undefined"
					? Math.min(440, window.innerWidth - 24)
					: 440
			}
			open={!!objectiveId}
			onClose={() => setId(null)}
			destroyOnClose
			styles={{ body: { paddingTop: 16 } }}
		>
			{!objective ? (
				<div className="py-8 text-center text-slate-400">
					<Empty description="Không tìm thấy mục tiêu" />
				</div>
			) : !visible ? (
				<div className="py-8 text-center text-slate-400">
					<Empty description="Bạn không có quyền xem mục tiêu này" />
				</div>
			) : (
				<div className="space-y-4">
					<div>
						<div className="mb-2 flex flex-wrap gap-1.5">
							<Tag className="!m-0">{objective.level}</Tag>
							<Tag className="!m-0">{objective.period}</Tag>
							<Tag className="!m-0">{VIS_LABEL[objective.visibility] ?? objective.visibility}</Tag>
						</div>
						<Title level={4} className="!mb-2 !mt-0 !text-base !font-semibold">
							{objective.title}
						</Title>
						<Text type="secondary" className="text-sm">
							{objective.objectiveStatement || objective.description}
						</Text>
					</div>

					<div className="flex flex-wrap items-center gap-3 border-y border-slate-100 py-3">
						<Avatar className="text-white" style={{ backgroundColor: BASE_GOAL_GREEN }}>
							{ownerName.slice(0, 1)}
						</Avatar>
						<div className="min-w-0 flex-1">
							<Text className="block text-xs text-slate-400">Owner</Text>
							<Text className="font-medium">{ownerName}</Text>
						</div>
						<Tag className="!m-0">{objective.status}</Tag>
					</div>

					<div>
						<Text className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">
							Tiến độ tổng
						</Text>
						<Progress
							percent={objective.progress}
							strokeColor={BASE_GOAL_GREEN}
						/>
					</div>

					<Tabs
						defaultActiveKey="overview"
						items={[
							{
								key: "overview",
								label: "Tổng quan",
								children: (
									<Descriptions size="small" column={1} bordered>
										<Descriptions.Item label="Mô tả">{objective.description || "—"}</Descriptions.Item>
										<Descriptions.Item label="Hiện thực hoá">{objective.realizationPlan || "—"}</Descriptions.Item>
										<Descriptions.Item label="Thời gian">
											{objective.startDate} → {objective.endDate}
										</Descriptions.Item>
									</Descriptions>
								),
							},
							{
								key: "krs",
								label: "Key Results",
								children: (
									<List
										dataSource={objective.keyResults}
										locale={{ emptyText: "Chưa có KR" }}
										renderItem={(kr) => (
											<List.Item className="!px-0">
												<div className="w-full rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2">
													<Text className="mb-1 block text-sm font-medium">{kr.title}</Text>
													<Progress percent={kr.progress} size="small" showInfo strokeColor={BASE_GOAL_GREEN} />
													<Text type="secondary" className="text-xs">
														Hiện tại {kr.currentValue} → Mục tiêu {kr.targetValue}
														{kr.unit ? ` ${kr.unit}` : ""}
														{" · "}
														Trọng số {kr.weightPercent}%
													</Text>
													<Link
														to={`/okr/check-ins?kr=${encodeURIComponent(kr.id)}`}
														className="mt-1 inline-block text-xs font-medium"
														style={{ color: BASE_GOAL_GREEN }}
														onClick={() => setId(null)}
													>
														Ghi check-in cho KR này
													</Link>
												</div>
											</List.Item>
										)}
									/>
								),
							},
							{
								key: "okr-links",
								label: "Liên kết OKR",
								children: (() => {
									const parents =
										objective.parentObjectiveLinks ??
										(objective.parentId ? [{ objectiveId: objective.parentId }] : []);
									const related = objective.relatedObjectiveIds.map((rid) => {
										const title = objectives.find((x) => x.id === rid)?.title ?? rid;
										return { id: rid, title };
									});
									if (!parents.length && !related.length) {
										return <Empty description="Chưa có liên kết" />;
									}
									return (
										<div className="space-y-4">
											{parents.length ? (
												<div>
													<Text className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">
														OKR cấp trên
													</Text>
													<div className="space-y-2">
														{parents.map((p) => {
															const title =
																objectives.find((x) => x.id === p.objectiveId)?.title ?? p.objectiveId;
															return (
																<div
																	key={p.objectiveId}
																	className="rounded-lg border border-slate-100 bg-slate-50/80 px-3 py-2"
																>
																	<Text className="mb-1 block text-sm font-medium">{title}</Text>
																	{p.description ? (
																		<Text type="secondary" className="text-xs">
																			{p.description}
																		</Text>
																	) : (
																		<Text type="secondary" className="text-xs italic">
																			Chưa có mô tả liên kết
																		</Text>
																	)}
																</div>
															);
														})}
													</div>
												</div>
											) : null}
											{related.length ? (
												<div>
													<Text className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-400">
														Liên kết chéo
													</Text>
													<List
														size="small"
														dataSource={related}
														renderItem={(r) => (
															<List.Item className="!px-0">
																<Text className="text-sm">{r.title}</Text>
															</List.Item>
														)}
													/>
												</div>
											) : null}
										</div>
									);
								})(),
							},
							{
								key: "links",
								label: "Tài liệu",
								children: objective.docLinks.length ? (
									<List
										size="small"
										dataSource={objective.docLinks}
										renderItem={(d) => (
											<List.Item className="!px-0">
												<a className="hover:underline" style={{ color: BASE_GOAL_GREEN }} href={d.url} target="_blank" rel="noreferrer">
													{d.title}
												</a>
											</List.Item>
										)}
									/>
								) : (
									<Empty description="Chưa có tài liệu" />
								),
							},
						]}
					/>

					<Space direction="vertical" className="w-full" size="middle">
						<Link to={`/okr/objective/${objective.id}`} className="block w-full">
							<Button type="primary" block onClick={() => setId(null)}>
								Mở trang đầy đủ
							</Button>
						</Link>
						<Link
							to={
								objective.keyResults[0]
									? `/okr/check-ins?kr=${encodeURIComponent(objective.keyResults[0].id)}`
									: "/okr/check-ins"
							}
							className="block w-full"
						>
							<Button block onClick={() => setId(null)}>
								Mở check-in
							</Button>
						</Link>
					</Space>
				</div>
			)}
		</Drawer>
	);
}
