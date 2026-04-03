import { BASE_GOAL_GREEN } from "@admin-dashboard/pages/okr/base-goal-theme";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import { Button, Card, Progress, Skeleton, Table, Typography } from "antd";
import { useMemo } from "react";
import { Link } from "react-router";
import { shallow } from "zustand/shallow";
import OkrShell from "../components/OkrShell";

const { Text } = Typography;

function ownerLabel(
	objective: { ownerType: string; ownerId: string },
	users: { id: string; name: string }[],
	departments: { id: string; name: string }[],
): string {
	if (objective.ownerType === "user") {
		return users.find((u) => u.id === objective.ownerId)?.name ?? objective.ownerId;
	}
	return departments.find((d) => d.id === objective.ownerId)?.name ?? objective.ownerId;
}

export default function OkrKeyResultsPage() {
	const { objectives, users, departments, currentPeriod } = useOKRSpaceStore(
		(s) => ({
			objectives: s.objectives,
			users: s.users,
			departments: s.departments,
			currentPeriod: s.currentPeriod,
		}),
		shallow,
	);

	const flat = useMemo(() => {
		const out: {
			key: string;
			krTitle: string;
			objectiveTitle: string;
			objectiveId: string;
			owner: string;
			current: number;
			target: number;
			pct: number;
			unit: string;
		}[] = [];
		for (const o of objectives.filter((x) => x.period === currentPeriod)) {
			const owner = ownerLabel(o, users, departments);
			for (const kr of o.keyResults) {
				out.push({
					key: kr.id,
					krTitle: kr.title,
					objectiveTitle: o.title,
					objectiveId: o.id,
					owner,
					current: kr.currentValue,
					target: kr.targetValue,
					pct: kr.progress,
					unit: kr.unit,
				});
			}
		}
		return out;
	}, [objectives, users, departments, currentPeriod]);

	return (
		<OkrShell>
			{objectives.length === 0 ? (
				<Skeleton active paragraph={{ rows: 10 }} />
			) : (
				<Card>
					<Text type="secondary" className="mb-3 block text-sm">
						Chu kỳ: <strong>{currentPeriod}</strong>
					</Text>
					<Table
						size="small"
						pagination={{ pageSize: 15 }}
						rowKey="key"
						dataSource={flat}
						columns={[
							{
								title: "Kết quả then chốt",
								dataIndex: "krTitle",
								render: (v, r: (typeof flat)[0]) => (
									<div>
										<Text strong>{v}</Text>
										<div className="text-xs text-slate-500">
											<Link
												className="text-inherit hover:underline"
												style={{ color: BASE_GOAL_GREEN }}
												to={`/okr/objective/${r.objectiveId}`}
											>
												{r.objectiveTitle}
											</Link>
										</div>
										<div className="mt-1">
											<Link to={`/okr/check-ins?kr=${encodeURIComponent(r.key)}`}>
												<Button type="link" size="small" className="!h-auto !p-0 text-xs">
													Check-in
												</Button>
											</Link>
										</div>
									</div>
								),
							},
							{ title: "Owner mục tiêu", dataIndex: "owner" },
							{
								title: "Tiến độ",
								width: 200,
								render: (_: unknown, r: (typeof flat)[0]) => (
									<Progress percent={r.pct} size="small" strokeColor={BASE_GOAL_GREEN} />
								),
							},
							{
								title: "Giá trị",
								render: (_: unknown, r: (typeof flat)[0]) => (
									<span className="tabular-nums text-xs">
										{r.current} / {r.target} {r.unit ? ` ${r.unit}` : ""}
									</span>
								),
							},
						]}
					/>
				</Card>
			)}
		</OkrShell>
	);
}
