import { BASE_GOAL_GREEN } from "@admin-dashboard/pages/okr/base-goal-theme";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import { Avatar, Card, Collapse, Table, Typography } from "antd";
import { useMemo } from "react";
import { Link } from "react-router";
import { shallow } from "zustand/shallow";
import OkrShell from "../components/OkrShell";

const { Text } = Typography;

type Row = {
	userId: string;
	name: string;
	orgName: string;
	okrOwned: number;
	krOwned: number;
};

export default function OkrMembersPage() {
	const { objectives, users, departments, currentPeriod, getVisibleObjectives } = useOKRSpaceStore(
		(s) => ({
			objectives: s.objectives,
			users: s.users,
			departments: s.departments,
			currentPeriod: s.currentPeriod,
			getVisibleObjectives: s.getVisibleObjectives,
		}),
		shallow,
	);

	const rows = useMemo(() => {
		const periodObjs = getVisibleObjectives({ periodId: currentPeriod });
		const deptName = (id: string) => departments.find((d) => d.id === id)?.name ?? id;

		return users.map((u) => {
			const owned = periodObjs.filter(
				(o) => o.ownerType === "user" && o.ownerId === u.id,
			);
			const krOwned = owned.reduce((s, o) => s + o.keyResults.length, 0);
			return {
				userId: u.id,
				name: u.name,
				orgName: deptName(u.departmentId),
				okrOwned: owned.length,
				krOwned,
			} satisfies Row;
		});
	}, [objectives, users, departments, currentPeriod, getVisibleObjectives]);

	const panels = useMemo(() => {
		const m = new Map<string, Row[]>();
		for (const r of rows) {
			const list = m.get(r.orgName) ?? [];
			list.push(r);
			m.set(r.orgName, list);
		}
		return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], "vi"));
	}, [rows]);

	const columns = [
		{
			title: "Thành viên",
			render: (_: unknown, r: Row) => (
				<div className="flex items-center gap-2">
					<Avatar style={{ backgroundColor: BASE_GOAL_GREEN }}>{r.name.slice(0, 1)}</Avatar>
					<Text strong>{r.name}</Text>
				</div>
			),
		},
		{
			title: "Mục tiêu (chu kỳ)",
			dataIndex: "okrOwned",
			sorter: (a: Row, b: Row) => a.okrOwned - b.okrOwned,
		},
		{
			title: "Số KR",
			dataIndex: "krOwned",
			sorter: (a: Row, b: Row) => a.krOwned - b.krOwned,
		},
		{
			title: "",
			key: "act",
			width: 120,
			render: (_: unknown, r: Row) => (
				<Link to={`/okr/tree?q=${encodeURIComponent(r.name)}`}>Xem trên cây</Link>
			),
		},
	];

	return (
		<OkrShell>
			<Text type="secondary" className="mb-3 block text-sm">
				Chu kỳ: <strong>{currentPeriod}</strong>
			</Text>
			{panels.length === 0 ? (
				<Card>
					<Text type="secondary">Chưa có dữ liệu thành viên.</Text>
				</Card>
			) : (
				<Card>
					<Collapse
						defaultActiveKey={panels.map(([k]) => k)}
						items={panels.map(([orgName, members]) => ({
							key: orgName,
							label: (
								<span>
									<Text strong>{orgName}</Text>
									<Text type="secondary" className="ml-2 text-xs">
										({members.length} thành viên)
									</Text>
								</span>
							),
							children: (
								<Table
									size="middle"
									pagination={false}
									rowKey={(r) => r.userId}
									dataSource={members}
									columns={columns}
								/>
							),
						}))}
					/>
				</Card>
			)}
		</OkrShell>
	);
}
