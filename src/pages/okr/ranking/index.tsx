import { useOkrWorkspaceFilter } from "@admin-dashboard/hooks/useOkrWorkspaceFilter";
import { listObjectives } from "@admin-dashboard/services/okr/okr-mock-service";
import { useQuery } from "@tanstack/react-query";
import { Avatar, Card, Skeleton, Table, Typography } from "antd";
import { useMemo } from "react";
import OkrShell from "../components/OkrShell";

const { Text } = Typography;

type RankRow = {
	key: string;
	rank: number;
	name: string;
	avgProgress: number;
	okrCount: number;
	score: number;
};

export default function OkrRankingPage() {
	const workspace = useOkrWorkspaceFilter();
	const { data: objectives = [], isLoading } = useQuery({
		queryKey: [
			"okr",
			"objectives",
			"ranking",
			workspace.cycleId ?? "all",
			workspace.goalFramework ?? "all",
		],
		queryFn: () => listObjectives(workspace),
	});

	const rows = useMemo(() => {
		const by = new Map<
			string,
			{ name: string; sum: number; n: number; okrCount: number }
		>();
		for (const o of objectives) {
			const id = o.owner.id;
			const cur = by.get(id) ?? { name: o.owner.name, sum: 0, n: 0, okrCount: 0 };
			cur.sum += o.progressPercent;
			cur.n += 1;
			cur.okrCount += 1;
			by.set(id, cur);
		}
		const list: RankRow[] = [...by.entries()].map(([key, v]) => {
			const avgProgress = v.n ? Math.round(v.sum / v.n) : 0;
			/** Điểm demo: tiến độ TB + thưởng theo số mục tiêu được giao (theo mô tả Base Goal) */
			const score = avgProgress + v.okrCount * 3;
			return {
				key,
				rank: 0,
				name: v.name,
				avgProgress,
				okrCount: v.okrCount,
				score,
			};
		});
		list.sort((a, b) => b.score - a.score);
		list.forEach((r, i) => {
			r.rank = i + 1;
		});
		return list;
	}, [objectives]);

	return (
		<OkrShell>
			{isLoading ? (
				<Skeleton active paragraph={{ rows: 8 }} />
			) : (
				<Card>
					<Table
						size="middle"
						rowKey="key"
						dataSource={rows}
						pagination={{ pageSize: 12 }}
						columns={[
							{
								title: "Hạng",
								dataIndex: "rank",
								width: 72,
								render: (n: number) => (
									<Text strong className="tabular-nums text-[#009a76]">
										{n}
									</Text>
								),
							},
							{
								title: "Cá nhân",
								render: (_, r) => (
									<div className="flex items-center gap-2">
										<Avatar style={{ backgroundColor: "#009a76" }}>
											{r.name.slice(0, 1)}
										</Avatar>
										{r.name}
									</div>
								),
							},
							{
								title: "Tiến độ TB %",
								dataIndex: "avgProgress",
								sorter: (a, b) => a.avgProgress - b.avgProgress,
							},
							{
								title: "Số mục tiêu được giao",
								dataIndex: "okrCount",
							},
							{
								title: "Điểm (demo)",
								dataIndex: "score",
								sorter: (a, b) => a.score - b.score,
							},
						]}
					/>
				</Card>
			)}
		</OkrShell>
	);
}
