import type { OrgUnit } from "#admin-dashboard/okr";
import { Button, Input, Space, Tree, Typography } from "antd";
import type { DataNode } from "antd/es/tree";
import { useMemo, useState } from "react";

const { Text } = Typography;

type Props = {
	units: OrgUnit[];
	selectedKeys: string[];
	onSelect: (keys: string[]) => void;
	/** Shortcut kiểu Base “team tôi theo dõi” */
	quickTeams?: { id: string; label: string }[];
};

function toDataNodes(units: OrgUnit[]): DataNode[] {
	return units.map((u) => ({
		key: u.id,
		title: u.name,
		children: u.children?.length ? toDataNodes(u.children) : undefined,
	}));
}

export default function OrgSidebar({ units, selectedKeys, onSelect, quickTeams }: Props) {
	const [q, setQ] = useState("");
	const treeData = useMemo(() => {
		const raw = toDataNodes(units);
		if (!q.trim()) return raw;
		const qv = q.toLowerCase();
		const filterNodes = (nodes: DataNode[]): DataNode[] =>
			nodes
				.map((n) => {
					const title = String(n.title ?? "");
					const match = title.toLowerCase().includes(qv);
					const children = n.children ? filterNodes(n.children as DataNode[]) : [];
					if (match || children.length) {
						return { ...n, children: children.length ? children : n.children };
					}
					return null;
				})
				.filter(Boolean) as DataNode[];
		return filterNodes(raw);
	}, [units, q]);

	return (
		<div className="flex h-full min-h-[min(52vh,360px)] w-[196px] shrink-0 flex-col gap-1.5 rounded-md border-0 bg-white p-2 sm:w-[204px]">
			<div className="text-[10px] font-semibold uppercase leading-tight tracking-wide text-slate-500">
				Cơ cấu tổ chức
			</div>
			<Input
				allowClear
				placeholder="Tìm…"
				value={q}
				onChange={(e) => setQ(e.target.value)}
				size="small"
				className="!border-slate-400"
			/>
			{quickTeams?.length ? (
				<div className="border-t border-slate-300 pt-1.5">
					<Text className="text-[9px] font-semibold uppercase tracking-wide text-slate-400">
						Team
					</Text>
					<Space wrap size={[2, 2]} className="mt-1">
						{quickTeams.map((t) => (
							<Button
								key={t.id}
								size="small"
								type={selectedKeys[0] === t.id ? "primary" : "default"}
								className={`!px-1.5 !text-[11px] ${
									selectedKeys[0] === t.id ? "" : "!border-slate-400 !text-slate-700"
								}`}
								onClick={() => onSelect([t.id])}
							>
								{t.label}
							</Button>
						))}
					</Space>
				</div>
			) : null}
			<div className="min-h-0 flex-1 overflow-auto [&_.ant-tree]:text-xs [&_.ant-tree-title]:!text-xs [&_.ant-tree-node-content-wrapper]:!py-0.5">
				<Tree
					showLine
					defaultExpandAll
					blockNode
					selectedKeys={selectedKeys}
					onSelect={(keys) => onSelect(keys as string[])}
					treeData={treeData}
				/>
			</div>
		</div>
	);
}
