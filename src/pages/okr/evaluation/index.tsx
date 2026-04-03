import { useOkrWorkspaceFilter } from "@admin-dashboard/hooks/useOkrWorkspaceFilter";
import {
	listCycleEvaluations,
	listObjectives,
	submitCycleEvaluation,
} from "@admin-dashboard/services/okr/okr-mock-service";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ColumnsType } from "antd/es/table";
import {
	Button,
	Card,
	Form,
	Input,
	InputNumber,
	Modal,
	Skeleton,
	Table,
	Tag,
	Typography,
	message,
} from "antd";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import OkrShell from "../components/OkrShell";
import { BASE_GOAL_GREEN } from "../base-goal-theme";

const { Text } = Typography;

type EvalTableRow = {
	key: string;
	title: string;
	reviewer: string;
	status: "evaluated" | "pending";
	note: string;
	score?: number;
};

export default function OkrEvaluationPage() {
	const workspace = useOkrWorkspaceFilter();
	const qc = useQueryClient();
	const [form] = Form.useForm();
	const [modalOpen, setModalOpen] = useState(false);
	const [selectedObjectiveId, setSelectedObjectiveId] = useState<string | null>(null);

	const { data: objectives = [], isLoading: lo } = useQuery({
		queryKey: [
			"okr",
			"objectives",
			"evaluation",
			workspace.cycleId ?? "all",
			workspace.goalFramework ?? "all",
		],
		queryFn: () => listObjectives(workspace),
	});

	const evalFilter = workspace.cycleId ? { cycleId: workspace.cycleId } : undefined;
	const { data: evaluations = [], isLoading: le } = useQuery({
		queryKey: ["okr", "evaluations", workspace.cycleId ?? "all"],
		queryFn: () => listCycleEvaluations(evalFilter),
	});

	const evalByObjective = useMemo(() => {
		const m = new Map<string, (typeof evaluations)[number]>();
		for (const e of evaluations) {
			if (!m.has(e.objectiveId)) m.set(e.objectiveId, e);
		}
		return m;
	}, [evaluations]);

	const rows: EvalTableRow[] = useMemo(
		() =>
			objectives.map((o) => {
				const ev = evalByObjective.get(o.id);
				return {
					key: o.id,
					title: o.title,
					reviewer: ev?.evaluatorName ?? o.reviewer?.name ?? "—",
					status: ev ? "evaluated" : "pending",
					note: ev?.note ?? "Chưa có đánh giá cho chu kỳ này",
					score: ev?.score,
				};
			}),
		[objectives, evalByObjective],
	);

	const openModal = (objectiveId: string) => {
		const ev = evalByObjective.get(objectiveId);
		setSelectedObjectiveId(objectiveId);
		form.setFieldsValue({
			score: ev?.score ?? 4,
			note: ev?.note ?? "",
		});
		setModalOpen(true);
	};

	const columns: ColumnsType<EvalTableRow> = [
		{
			title: "Mục tiêu",
			dataIndex: "title",
			render: (v, r) => (
				<Link
					to={`/okr/objective/${r.key}`}
					className="font-medium hover:underline"
					style={{ color: BASE_GOAL_GREEN }}
				>
					{v}
				</Link>
			),
		},
		{
			title: "Điểm",
			dataIndex: "score",
			width: 80,
			render: (s: number | undefined) => (s != null ? <Text strong>{s}/5</Text> : "—"),
		},
		{ title: "Người đánh giá", dataIndex: "reviewer" },
		{
			title: "Trạng thái",
			dataIndex: "status",
			render: (s: EvalTableRow["status"]) => {
				const map: Record<string, { c: string; t: string }> = {
					evaluated: { c: "success", t: "Đã đánh giá" },
					pending: { c: "warning", t: "Chờ đánh giá" },
				};
				const x = map[s] ?? map.pending;
				return <Tag color={x.c}>{x.t}</Tag>;
			},
		},
		{ title: "Ghi chú", dataIndex: "note", ellipsis: true },
		{
			title: "",
			key: "act",
			width: 120,
			render: (_, r) => (
				<Button type="link" size="small" onClick={() => openModal(r.key)}>
					{r.status === "evaluated" ? "Cập nhật" : "Đánh giá"}
				</Button>
			),
		},
	];

	const { mutateAsync, isPending } = useMutation({
		mutationFn: submitCycleEvaluation,
		onSuccess: () => {
			message.success("Đã lưu đánh giá");
			qc.invalidateQueries({ queryKey: ["okr", "evaluations"] });
			setModalOpen(false);
			setSelectedObjectiveId(null);
			form.resetFields();
		},
		onError: (e: Error) => message.error(e.message || "Không lưu được"),
	});

	const loading = lo || le;

	return (
		<OkrShell>
			{loading ? (
				<Skeleton active paragraph={{ rows: 8 }} />
			) : (
				<Card>
					<Table
						size="middle"
						rowKey="key"
						dataSource={rows}
						pagination={{ pageSize: 10 }}
						columns={columns}
					/>
					<Text type="secondary" className="mt-3 block text-xs">
						Khi chọn một chu kỳ cụ thể trên thanh trên, chỉ hiển thị đánh giá của chu kỳ đó. &quot;Tất cả
						chu kỳ&quot; gộp mọi bản ghi đánh giá.
					</Text>
				</Card>
			)}

			<Modal
				title="Đánh giá mục tiêu (theo chu kỳ)"
				open={modalOpen}
				onCancel={() => {
					setModalOpen(false);
					setSelectedObjectiveId(null);
					form.resetFields();
				}}
				footer={null}
				destroyOnClose
			>
				<Form
					form={form}
					layout="vertical"
					onFinish={async (v) => {
						if (!selectedObjectiveId) return;
						const obj = objectives.find((o) => o.id === selectedObjectiveId);
						await mutateAsync({
							objectiveId: selectedObjectiveId,
							score: v.score,
							note: v.note,
							cycleId: obj?.cycleId,
						});
					}}
				>
					<Form.Item name="score" label="Điểm (1–5)" rules={[{ required: true }]}>
						<InputNumber min={1} max={5} className="w-full" />
					</Form.Item>
					<Form.Item name="note" label="Nhận xét" rules={[{ required: true }]}>
						<Input.TextArea rows={4} placeholder="Nhận xét đạt/chưa đạt, hành động tiếp theo…" />
					</Form.Item>
					<Button type="primary" htmlType="submit" block loading={isPending}>
						Lưu đánh giá
					</Button>
				</Form>
			</Modal>
		</OkrShell>
	);
}
