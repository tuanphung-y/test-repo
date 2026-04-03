import { Tag } from "antd";
import type { OKRStatus } from "#admin-dashboard/okr-space";

const LABEL: Record<OKRStatus, string> = {
	on_track: "Đúng tiến độ",
	at_risk: "Cần chú ý",
	behind: "Chậm tiến độ",
	completed: "Hoàn thành",
	not_started: "Chưa bắt đầu",
};

const STYLE: Record<OKRStatus, { color?: string; className?: string }> = {
	on_track: { className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
	at_risk: { className: "border-amber-200 bg-amber-50 text-amber-800" },
	behind: { className: "border-red-200 bg-red-50 text-red-800" },
	completed: { className: "border-blue-200 bg-blue-50 text-blue-800" },
	not_started: { className: "border-gray-200 bg-gray-50 text-gray-600" },
};

type Props = { status: OKRStatus; size?: "sm" | "md" };

export default function OkrSpaceStatusBadge({ status, size = "sm" }: Props) {
	const s = STYLE[status];
	return (
		<Tag
			className={`!m-0 ${size === "md" ? "!px-2 !py-0.5 !text-xs" : "!text-[11px]"} ${s.className ?? ""}`}
		>
			{LABEL[status]}
		</Tag>
	);
}
