import { BASE_GOAL_GREEN } from "@admin-dashboard/pages/okr/base-goal-theme";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import { Card, Progress, Table, Tag, Typography } from "antd";
import { useMemo } from "react";
import { Link } from "react-router";
import { shallow } from "zustand/shallow";
import OkrShell from "../components/OkrShell";

const { Text } = Typography;

export default function OkrDepartmentsPage() {
	const { objectives, departments, currentPeriod, getDepartmentProgress } = useOKRSpaceStore(
		(s) => ({
			objectives: s.objectives,
			departments: s.departments,
			currentPeriod: s.currentPeriod,
			getDepartmentProgress: s.getDepartmentProgress,
		}),
		shallow,
	);

	const rows = useMemo(() => {
		return departments.map((d) => {
			const deptObjectives = objectives.filter(
				(o) => o.period === currentPeriod && o.level === "department" && o.ownerId === d.id,
			);
			const progress = getDepartmentProgress(d.id);
			return {
				key: d.id,
				name: `${d.icon} ${d.name}`,
				rawName: d.name,
				members: d.memberIds.length,
				objCount: deptObjectives.length,
				progress,
				firstObjId: deptObjectives[0]?.id,
			};
		});
	}, [objectives, departments, currentPeriod, getDepartmentProgress]);

	return (
		<OkrShell>
			<Text type="secondary" className="mb-3 block text-sm">
				Tiến độ phòng ban lấy từ mục tiêu cấp department (nếu có) · Chu kỳ:{" "}
				<Tag className="!m-0">{currentPeriod}</Tag>
			</Text>
			<Card>
				<Table
					size="middle"
					pagination={false}
					dataSource={rows}
					columns={[
						{
							title: "Phòng ban",
							dataIndex: "name",
							render: (v: string, r: (typeof rows)[0]) => (
								<div>
									<Text strong>{v}</Text>
									{r.firstObjId ? (
										<div className="mt-1">
											<Link
												className="text-sm hover:underline"
												style={{ color: BASE_GOAL_GREEN }}
												to={`/okr/objective/${r.firstObjId}`}
											>
												Xem mục tiêu khối
											</Link>
										</div>
									) : null}
								</div>
							),
						},
						{ title: "Thành viên", dataIndex: "members", width: 110 },
						{ title: "Số mục tiêu (O)", dataIndex: "objCount", width: 130 },
						{
							title: "Tiến độ",
							width: 220,
							render: (_: unknown, r: (typeof rows)[0]) => (
								<Progress
									percent={r.progress}
									size="small"
									strokeColor={BASE_GOAL_GREEN}
								/>
							),
						},
					]}
				/>
			</Card>
		</OkrShell>
	);
}
