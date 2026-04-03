import { BASE_GOAL_GREEN } from "@admin-dashboard/pages/okr/base-goal-theme";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import type { OKRStatus } from "#admin-dashboard/okr-space";
import { Card, Col, Progress, Row, Statistic, Tag, Typography } from "antd";
import { useMemo } from "react";
import { shallow } from "zustand/shallow";
import OkrShell from "../components/OkrShell";

const { Text } = Typography;

const STATUS_ORDER: OKRStatus[] = [
	"on_track",
	"at_risk",
	"behind",
	"not_started",
	"completed",
];

const STATUS_LABEL: Record<OKRStatus, string> = {
	on_track: "Đúng hướng",
	at_risk: "Cảnh báo",
	behind: "Tụt hậu",
	completed: "Hoàn thành",
	not_started: "Chưa bắt đầu",
};

export default function OkrAnalyticsPage() {
	const { objectives, currentPeriod } = useOKRSpaceStore(
		(s) => ({
			objectives: s.objectives,
			currentPeriod: s.currentPeriod,
		}),
		shallow,
	);

	const inPeriod = useMemo(
		() => objectives.filter((o) => o.period === currentPeriod),
		[objectives, currentPeriod],
	);

	const byStatus = useMemo(() => {
		const m = new Map<OKRStatus, number>();
		for (const s of STATUS_ORDER) m.set(s, 0);
		for (const o of inPeriod) {
			m.set(o.status, (m.get(o.status) ?? 0) + 1);
		}
		return m;
	}, [inPeriod]);

	const byLevel = useMemo(() => {
		const company = inPeriod.filter((o) => o.level === "company").length;
		const department = inPeriod.filter((o) => o.level === "department").length;
		const individual = inPeriod.filter((o) => o.level === "individual").length;
		return { company, department, individual };
	}, [inPeriod]);

	const avgKrProgress = useMemo(() => {
		let sum = 0;
		let n = 0;
		for (const o of inPeriod) {
			for (const kr of o.keyResults) {
				sum += kr.progress;
				n += 1;
			}
		}
		return n === 0 ? 0 : Math.round(sum / n);
	}, [inPeriod]);

	const total = inPeriod.length || 1;

	return (
		<OkrShell>
			<Text type="secondary" className="mb-4 block">
				Phân tích nhanh trên dữ liệu mock · Chu kỳ <Tag>{currentPeriod}</Tag>
			</Text>
			<Row gutter={[16, 16]}>
				<Col xs={24} md={8}>
					<Card title="Tiến độ TB (mục tiêu)">
						<Statistic
							suffix="%"
							value={
								inPeriod.length === 0
									? 0
									: Math.round(
											inPeriod.reduce((s, o) => s + o.progress, 0) / inPeriod.length,
										)
							}
						/>
					</Card>
				</Col>
				<Col xs={24} md={8}>
					<Card title="Tiến độ TB (KR)">
						<Statistic suffix="%" value={avgKrProgress} valueStyle={{ color: BASE_GOAL_GREEN }} />
					</Card>
				</Col>
				<Col xs={24} md={8}>
					<Card title="Tổng mục tiêu">
						<Statistic value={inPeriod.length} />
					</Card>
				</Col>
			</Row>

			<Card className="mt-4" title="Phân bổ trạng thái">
				<div className="space-y-3">
					{STATUS_ORDER.map((st) => {
						const count = byStatus.get(st) ?? 0;
						const pct = Math.round((count / total) * 100);
						return (
							<div key={st}>
								<div className="mb-1 flex justify-between text-sm">
									<span>{STATUS_LABEL[st]}</span>
									<span className="tabular-nums text-slate-600">
										{count} ({pct}%)
									</span>
								</div>
								<Progress
									percent={pct}
									size="small"
									showInfo={false}
									strokeColor={st === "on_track" ? BASE_GOAL_GREEN : undefined}
								/>
							</div>
						);
					})}
				</div>
			</Card>

			<Card className="mt-4" title="Theo cấp">
				<Row gutter={[16, 16]}>
					<Col xs={24} sm={8}>
						<Statistic title="Công ty" value={byLevel.company} />
					</Col>
					<Col xs={24} sm={8}>
						<Statistic title="Phòng ban" value={byLevel.department} />
					</Col>
					<Col xs={24} sm={8}>
						<Statistic title="Cá nhân" value={byLevel.individual} />
					</Col>
				</Row>
			</Card>
		</OkrShell>
	);
}
