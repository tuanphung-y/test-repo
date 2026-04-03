import { BASE_GOAL_GREEN } from "@admin-dashboard/pages/okr/base-goal-theme";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import type { ConfidenceLevel } from "#admin-dashboard/okr-space";
import {
	Button,
	Card,
	Drawer,
	Form,
	Input,
	InputNumber,
	List,
	Select,
	Tag,
	Typography,
	message,
} from "antd";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { shallow } from "zustand/shallow";
import OkrShell from "../components/OkrShell";

const { Text } = Typography;

type FlatRow = {
	id: string;
	objectiveId: string;
	objectiveTitle: string;
	krId: string;
	krTitle: string;
	previousValue: number;
	newValue: number;
	note: string;
	confidence: ConfidenceLevel;
	createdAt: string;
	createdBy: string;
};

export default function OkrCheckInsPage() {
	const [searchParams] = useSearchParams();
	const [drawerOpen, setDrawerOpen] = useState(false);
	const [form] = Form.useForm();

	const { objectives, users, currentPeriod, currentUserId, addCheckIn, getVisibleObjectives } = useOKRSpaceStore(
		(s) => ({
			objectives: s.objectives,
			users: s.users,
			currentPeriod: s.currentPeriod,
			currentUserId: s.currentUserId,
			addCheckIn: s.addCheckIn,
			getVisibleObjectives: s.getVisibleObjectives,
		}),
		shallow,
	);

	const userName = (id: string) => users.find((u) => u.id === id)?.name ?? id;

	const inPeriod = useMemo(
		() => getVisibleObjectives({ periodId: currentPeriod }),
		[getVisibleObjectives, currentPeriod],
	);

	const flatRows = useMemo(() => {
		const out: FlatRow[] = [];
		for (const o of inPeriod) {
			for (const kr of o.keyResults) {
				for (const c of kr.checkIns) {
					out.push({
						id: c.id,
						objectiveId: o.id,
						objectiveTitle: o.title,
						krId: kr.id,
						krTitle: kr.title,
						previousValue: c.previousValue,
						newValue: c.newValue,
						note: c.note,
						confidence: c.confidence,
						createdAt: c.createdAt,
						createdBy: c.createdBy,
					});
				}
			}
		}
		out.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
		return out;
	}, [inPeriod]);

	const krOptions = useMemo(
		() =>
			inPeriod.flatMap((o) =>
				o.keyResults.map((kr) => ({
					label: `${o.title.length > 40 ? `${o.title.slice(0, 40)}…` : o.title} — ${kr.title}`,
					value: `${o.id}::${kr.id}`,
				})),
			),
		[inPeriod],
	);

	useEffect(() => {
		const kr = searchParams.get("kr");
		if (!kr) return;
		const hit = krOptions.find((o) => o.value.split("::")[1] === kr);
		if (hit) form.setFieldsValue({ objectiveKr: hit.value });
	}, [searchParams, krOptions, form]);

	return (
		<OkrShell>
			<Card
				title="Lịch sử check-in"
				extra={
					<Button type="primary" className="okr-ci-primary" onClick={() => setDrawerOpen(true)}>
						Ghi check-in
					</Button>
				}
			>
				<Text type="secondary" className="mb-3 block text-sm">
					Chu kỳ: <Tag>{currentPeriod}</Tag>
				</Text>
				<List
					dataSource={flatRows}
					locale={{ emptyText: "Chưa có check-in — bấm Ghi check-in" }}
					renderItem={(c) => (
						<List.Item>
							<div className="w-full">
								<div className="flex flex-wrap justify-between gap-2">
									<Text strong>{c.krTitle}</Text>
									<Tag>CL {c.confidence}</Tag>
								</div>
								<Text type="secondary" className="text-xs">
									{new Date(c.createdAt).toLocaleString("vi-VN")} · {userName(c.createdBy)}
								</Text>
								<div className="mt-1 text-sm text-slate-700">
									<Link
										className="hover:underline"
										style={{ color: BASE_GOAL_GREEN }}
										to={`/okr/objective/${c.objectiveId}`}
									>
										{c.objectiveTitle}
									</Link>
								</div>
								<div className="mt-1 text-sm">
									<Text type="secondary">Giá trị: </Text>
									{c.previousValue} → <strong>{c.newValue}</strong>
								</div>
								<div className="mt-1 text-sm">{c.note}</div>
							</div>
						</List.Item>
					)}
				/>
			</Card>

			<Drawer
				title="Ghi check-in"
				open={drawerOpen}
				onClose={() => setDrawerOpen(false)}
				width={400}
				destroyOnClose
			>
				<Form
					form={form}
					layout="vertical"
					initialValues={{
						confidence: 2 as ConfidenceLevel,
					}}
					onFinish={(v) => {
						const raw = v.objectiveKr as string;
						const [objectiveId, krId] = raw.split("::");
						if (!objectiveId || !krId) {
							message.error("Chọn KR hợp lệ");
							return;
						}
						const obj = objectives.find((o) => o.id === objectiveId);
						const kr = obj?.keyResults.find((k) => k.id === krId);
						if (!obj || !kr) {
							message.error("Không tìm thấy KR");
							return;
						}
						addCheckIn(objectiveId, krId, {
							previousValue: kr.currentValue,
							newValue: v.newValue as number,
							note: (v.note as string) || "",
							confidence: v.confidence as ConfidenceLevel,
							createdBy: currentUserId,
						});
						message.success("Đã ghi check-in");
						setDrawerOpen(false);
						form.resetFields();
					}}
				>
					<Form.Item
						name="objectiveKr"
						label="KQ then chốt"
						rules={[{ required: true, message: "Chọn KR" }]}
					>
						<Select
							showSearch
							optionFilterProp="label"
							placeholder="Chọn KR cần cập nhật"
							options={krOptions}
						/>
					</Form.Item>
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
						<Input.TextArea rows={3} placeholder="Tiến độ, rủi ro, bước tiếp theo…" />
					</Form.Item>
					<Button type="primary" htmlType="submit" block className="okr-ci-primary">
						Lưu check-in
					</Button>
				</Form>
			</Drawer>

			<style>{`
				.okr-ci-primary {
					background-color: ${BASE_GOAL_GREEN} !important;
					border-color: ${BASE_GOAL_GREEN} !important;
				}
				.okr-ci-primary:hover {
					filter: brightness(1.06);
				}
			`}</style>
		</OkrShell>
	);
}
