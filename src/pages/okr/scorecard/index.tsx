import { useOkrWorkspaceFilter } from "@admin-dashboard/hooks/useOkrWorkspaceFilter";
import {
	listObjectives,
	listOrgUnits,
} from "@admin-dashboard/services/okr/okr-mock-service";
import {
	buildScorecardRows,
	flattenOrgNameMap,
} from "@admin-dashboard/services/okr/okr-utils";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, Skeleton, Table, Typography } from "antd";
import { useMemo } from "react";
import OkrShell from "../components/OkrShell";

const { Text } = Typography;

function downloadScorecardCsv(
	rows: { orgName: string; okrCount: number; avgProgress: number; onTrack: number; atRisk: number; offTrack: number }[],
) {
	const header = ["Bộ phận", "Số mục tiêu", "Tiến độ TB %", "Đúng hướng/HT", "Cảnh báo", "Lệch hướng"];
	const lines = [
		header.join(";"),
		...rows.map((r) =>
			[r.orgName, r.okrCount, r.avgProgress, r.onTrack, r.atRisk, r.offTrack].join(";"),
		),
	];
	const blob = new Blob([`\uFEFF${lines.join("\n")}`], {
		type: "text/csv;charset=utf-8;",
	});
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = `bang-diem-muc-tieu-${new Date().toISOString().slice(0, 10)}.csv`;
	a.click();
	URL.revokeObjectURL(url);
}

export default function OkrScorecardPage() {
	const workspace = useOkrWorkspaceFilter();
	const { data: objectives = [], isLoading: lo } = useQuery({
		queryKey: [
			"okr",
			"objectives",
			"scorecard",
			workspace.cycleId ?? "all",
			workspace.goalFramework ?? "all",
		],
		queryFn: () => listObjectives(workspace),
	});
	const { data: orgUnits = [], isLoading: lu } = useQuery({
		queryKey: ["okr", "org", "scorecard"],
		queryFn: listOrgUnits,
	});

	const orgNameMap = useMemo(() => flattenOrgNameMap(orgUnits), [orgUnits]);
	const rows = useMemo(
		() => buildScorecardRows(objectives, orgNameMap),
		[objectives, orgNameMap],
	);
	const loading = lo || lu;

	return (
		<OkrShell>
			{loading ? (
				<Skeleton active paragraph={{ rows: 8 }} />
			) : (
				<Card
					extra={
						<Button
							type="primary"
							onClick={() => downloadScorecardCsv(rows)}
							disabled={!rows.length}
						>
							Xuất CSV (Excel)
						</Button>
					}
				>
					<Table
						size="middle"
						pagination={{ pageSize: 10 }}
						rowKey="orgUnitId"
						dataSource={rows}
						columns={[
							{ title: "Bộ phận / đơn vị", dataIndex: "orgName" },
							{
								title: "Số mục tiêu",
								dataIndex: "okrCount",
								sorter: (a, b) => a.okrCount - b.okrCount,
							},
							{
								title: "Tiến độ TB %",
								dataIndex: "avgProgress",
								sorter: (a, b) => a.avgProgress - b.avgProgress,
							},
							{ title: "Đúng hướng / HT", dataIndex: "onTrack" },
							{ title: "Cảnh báo", dataIndex: "atRisk" },
							{ title: "Lệch hướng", dataIndex: "offTrack" },
						]}
					/>
					<Text type="secondary" className="mt-3 block text-xs">
						Trên Base Goal thật: thêm bộ lọc bộ phận, chế độ xem và tìm kiếm mục tiêu — tại đây là bản demo.
					</Text>
				</Card>
			)}
		</OkrShell>
	);
}
