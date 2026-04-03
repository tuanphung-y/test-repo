import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import type { ConfidenceLevel, Objective } from "#admin-dashboard/okr-space";
import {
	Breadcrumb,
	Button,
	Card,
	Descriptions,
	Empty,
	Form,
	Input,
	InputNumber,
	List,
	Modal,
	Progress,
	Select,
	Skeleton,
	Space,
	Tabs,
	Tag,
	Timeline,
	Typography,
	message,
} from "antd";
import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { shallow } from "zustand/shallow";
import OkrShell from "../components/OkrShell";
import { BASE_GOAL_GREEN } from "../base-goal-theme";
import OkrSpaceStatusBadge from "../components/okr-space/OkrSpaceStatusBadge";

const { Text, Title } = Typography;

const LEVEL_LABEL: Record<Objective["level"], string> = {
	company: "Công ty",
	department: "Phòng ban",
	team: "Team",
	unit: "Đơn vị",
	individual: "Cá nhân",
};

function ownerLabel(
	obj: Objective,
	users: { id: string; name: string }[],
	departments: { id: string; name: string }[],
): string {
	if (obj.ownerType === "user") {
		return users.find((u) => u.id === obj.ownerId)?.name ?? obj.ownerId;
	}
	return departments.find((d) => d.id === obj.ownerId)?.name ?? obj.ownerId;
}

export default function OkrObjectiveDetailPage() {
	const { id } = useParams<{ id: string }>();
	const [checkInOpen, setCheckInOpen] = useState(false);
	const [checkInKrId, setCheckInKrId] = useState<string | null>(null);
	const [form] = Form.useForm();

	const { objectives, users, departments, currentUserId, addCheckIn } = useOKRSpaceStore(
		(s) => ({
			objectives: s.objectives,
			users: s.users,
			departments: s.departments,
			currentUserId: s.currentUserId,
			addCheckIn: s.addCheckIn,
		}),
		shallow,
	);

	const objective = useMemo(
		() => (id ? objectives.find((o) => o.id === id) : undefined),
		[objectives, id],
	);

	const breadcrumb = useMemo(() => {
		if (!objective) return [];
		const byId = new Map(objectives.map((o) => [o.id, o]));
		const chain: Objective[] = [];
		let cur: Objective | undefined = objective;
		const seen = new Set<string>();
		while (cur && !seen.has(cur.id)) {
			seen.add(cur.id);
			chain.unshift(cur);
			cur = cur.parentId ? byId.get(cur.parentId) : undefined;
		}
		return chain;
	}, [objective, objectives]);

	const timelineItems = useMemo(() => {
		if (!objective) return [];
		const merged: { at: string; color: string; node: ReactNode }[] = [];
		for (const kr of objective.keyResults) {
			for (const c of kr.checkIns) {
				merged.push({
					at: c.createdAt,
					color: c.confidence >= 2 ? "green" : "blue",
					node: (
						<div>
							<div className="text-xs text-gray-400">
								{new Date(c.createdAt).toLocaleString("vi-VN")}
							</div>
							<div className="font-medium">
								{kr.title}: {c.previousValue} → {c.newValue}
							</div>
							<div className="text-sm text-gray-600">{c.note}</div>
						</div>
					),
				});
			}
		}
		merged.sort((x, y) => y.at.localeCompare(x.at));
		return merged.map((m) => ({ color: m.color as "green" | "blue", children: m.node }));
	}, [objective]);

	const openCheckIn = (krId: string) => {
		setCheckInKrId(krId);
		const kr = objective?.keyResults.find((k) => k.id === krId);
		form.setFieldsValue({
			newValue: kr?.currentValue ?? 0,
			confidence: 2 as ConfidenceLevel,
			note: "",
		});
		setCheckInOpen(true);
	};

	if (!id) {
		return <Empty description="Thiếu mã mục tiêu" />;
	}

	return (
		<OkrShell>
			{!objective ? (
				objectives.length > 0 ? (
					<Empty description="Không tìm thấy mục tiêu" />
				) : (
					<Skeleton active paragraph={{ rows: 8 }} />
				)
			) : (
				<>
					<Breadcrumb
						className="mb-4"
						items={[
							{ title: <Link to="/okr/tree">Cây mục tiêu</Link> },
							...breadcrumb.map((o) => ({
								title:
									o.id === objective.id ? (
										<span>{o.title}</span>
									) : (
										<Link to={`/okr/objective/${o.id}`}>{o.title}</Link>
									),
							})),
						]}
					/>

					<Card className="mb-4">
						<div className="flex flex-wrap items-start justify-between gap-4">
							<div>
								<Title level={4} className="!mb-2">
									{objective.title}
								</Title>
								<Text type="secondary">{objective.description}</Text>
								<div className="mt-3 flex flex-wrap gap-2">
									<Tag>{LEVEL_LABEL[objective.level]}</Tag>
									<OkrSpaceStatusBadge status={objective.status} />
									<Tag>{objective.period}</Tag>
								</div>
							</div>
							<Space direction="vertical" align="end">
								<div className="text-right">
									<div className="font-medium">{ownerLabel(objective, users, departments)}</div>
									<Text type="secondary" className="text-xs">
										Owner
									</Text>
								</div>
							</Space>
						</div>
						<div className="mt-4">
							<Text className="text-xs text-gray-500">Tiến độ tổng</Text>
							<Progress percent={objective.progress} strokeColor={BASE_GOAL_GREEN} />
						</div>
						<div className="mt-3 flex flex-wrap gap-2">
							{objective.keyResults[0] ? (
								<Button type="primary" size="small" onClick={() => openCheckIn(objective.keyResults[0].id)}>
									Check-in nhanh
								</Button>
							) : (
								<Button type="primary" size="small" disabled>
									Check-in nhanh
								</Button>
							)}
							<Link to="/okr/tree">
								<Button size="small">Về cây mục tiêu</Button>
							</Link>
						</div>
					</Card>

					<Tabs
						defaultActiveKey="overview"
						items={[
							{
								key: "overview",
								label: "Tổng quan",
								children: (
									<Card>
										<Descriptions column={1} bordered size="small">
											<Descriptions.Item label="Mô tả">{objective.description || "—"}</Descriptions.Item>
											<Descriptions.Item label="Cập nhật lần cuối">
												{new Date(objective.updatedAt).toLocaleString("vi-VN")}
											</Descriptions.Item>
										</Descriptions>
									</Card>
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
											<List.Item>
												<div className="w-full">
													<div className="flex flex-wrap items-start justify-between gap-2">
														<Text strong>{kr.title}</Text>
														<Text type="secondary" className="tabular-nums">
															{kr.currentValue} / {kr.targetValue} {kr.unit}
														</Text>
													</div>
													<Progress
														percent={kr.progress}
														size="small"
														strokeColor={BASE_GOAL_GREEN}
														className="mt-2"
													/>
													<Button type="link" size="small" className="!h-auto !p-0" onClick={() => openCheckIn(kr.id)}>
														Ghi check-in
													</Button>
												</div>
											</List.Item>
										)}
									/>
								),
							},
							{
								key: "timeline",
								label: "Check-in",
								children: (
									<Card>
										{timelineItems.length === 0 ? (
											<Empty description="Chưa có check-in" />
										) : (
											<Timeline items={timelineItems} />
										)}
									</Card>
								),
							},
						]}
					/>

					<Modal
						title="Ghi check-in"
						open={checkInOpen}
						onCancel={() => setCheckInOpen(false)}
						footer={null}
						destroyOnClose
					>
						<Form
							form={form}
							layout="vertical"
							onFinish={(v) => {
								if (!checkInKrId || !objective) return;
								const kr = objective.keyResults.find((k) => k.id === checkInKrId);
								if (!kr) return;
								addCheckIn(objective.id, checkInKrId, {
									previousValue: kr.currentValue,
									newValue: v.newValue as number,
									note: (v.note as string) || "",
									confidence: v.confidence as ConfidenceLevel,
									createdBy: currentUserId,
								});
								message.success("Đã ghi check-in");
								setCheckInOpen(false);
								setCheckInKrId(null);
								form.resetFields();
							}}
						>
							<Form.Item
								name="newValue"
								label="Giá trị mới"
								rules={[{ required: true, message: "Nhập giá trị" }]}
							>
								<InputNumber className="w-full" />
							</Form.Item>
							<Form.Item name="confidence" label="Độ tin cậy (1–3)" rules={[{ required: true }]}>
								<Select
									options={[
										{ label: "1 — Thấp", value: 1 },
										{ label: "2 — Trung bình", value: 2 },
										{ label: "3 — Cao", value: 3 },
									]}
								/>
							</Form.Item>
							<Form.Item name="note" label="Ghi chú">
								<Input.TextArea rows={3} />
							</Form.Item>
							<Button type="primary" htmlType="submit" block style={{ backgroundColor: BASE_GOAL_GREEN, borderColor: BASE_GOAL_GREEN }}>
								Lưu
							</Button>
						</Form>
					</Modal>
				</>
			)}
		</OkrShell>
	);
}
