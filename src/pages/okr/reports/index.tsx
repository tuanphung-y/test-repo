import { useOkrWorkspaceFilter } from "@admin-dashboard/hooks/useOkrWorkspaceFilter";
import {
	listCheckInsForWorkspace,
	listCycleEvaluations,
	listObjectives,
} from "@admin-dashboard/services/okr/okr-mock-service";
import { useQuery } from "@tanstack/react-query";
import { Card, Col, Row, Skeleton, Statistic, Typography } from "antd";
import { useMemo } from "react";
import OkrShell from "../components/OkrShell";
import { BASE_GOAL_GREEN } from "../base-goal-theme";

const { Paragraph } = Typography;

export default function OkrReportsPage() {
	const workspace = useOkrWorkspaceFilter();
	const { data: objectives = [], isLoading: lo } = useQuery({
		queryKey: [
			"okr",
			"objectives",
			"reports",
			workspace.cycleId ?? "all",
			workspace.goalFramework ?? "all",
		],
		queryFn: () => listObjectives(workspace),
	});
	const { data: checkins = [], isLoading: lc } = useQuery({
		queryKey: [
			"okr",
			"checkins",
			"reports",
			workspace.cycleId ?? "all",
			workspace.goalFramework ?? "all",
		],
		queryFn: () => listCheckInsForWorkspace(workspace),
	});

	const evalFilter = workspace.cycleId ? { cycleId: workspace.cycleId } : undefined;
	const { data: evaluations = [], isLoading: le } = useQuery({
		queryKey: ["okr", "evaluations", "reports", workspace.cycleId ?? "all"],
		queryFn: () => listCycleEvaluations(evalFilter),
	});

	const avgProgress = useMemo(() => {
		if (!objectives.length) return 0;
		return Math.round(
			objectives.reduce((s, o) => s + o.progressPercent, 0) / objectives.length,
		);
	}, [objectives]);

	const evaluatedInScope = useMemo(() => {
		const ids = new Set(objectives.map((o) => o.id));
		return evaluations.filter((e) => ids.has(e.objectiveId)).length;
	}, [evaluations, objectives]);

	const loading = lo || lc || le;

	return (
		<OkrShell>
			{loading ? (
				<Skeleton active paragraph={{ rows: 6 }} />
			) : (
				<>
					<Row gutter={[16, 16]}>
						<Col xs={24} sm={12} lg={6}>
							<Card>
								<Statistic
									title="Mục tiêu (phạm vi)"
									value={objectives.length}
									valueStyle={{ color: BASE_GOAL_GREEN }}
								/>
							</Card>
						</Col>
						<Col xs={24} sm={12} lg={6}>
							<Card>
								<Statistic title="Check-in (phạm vi)" value={checkins.length} />
							</Card>
						</Col>
						<Col xs={24} sm={12} lg={6}>
							<Card>
								<Statistic
									title="Đã đánh giá (trong danh sách)"
									value={evaluatedInScope}
									valueStyle={{ color: "#722ed1" }}
								/>
							</Card>
						</Col>
						<Col xs={24} sm={12} lg={6}>
							<Card>
								<Statistic
									title="Tiến độ trung bình"
									suffix="%"
									value={avgProgress}
								/>
							</Card>
						</Col>
					</Row>
					<Card className="mt-4" title="Tổng quan báo cáo">
						<Paragraph type="secondary" className="!mb-0">
							Trên Base Goal, báo cáo kết hợp dữ liệu mục tiêu, cập nhật check-in và tiến độ để
							lãnh đạo đánh giá cả chu kỳ và chi tiết theo từng thành viên, đội nhóm. Bản demo này
							dùng mock; khi nối API thật có thể bổ sung biểu đồ xu hướng và xuất file.
						</Paragraph>
					</Card>
				</>
			)}
		</OkrShell>
	);
}
