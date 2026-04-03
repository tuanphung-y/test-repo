import { useOkrUiStore } from "@admin-dashboard/store/okrUiStore";
import { Spin } from "antd";
import { useEffect } from "react";
import { useNavigate } from "react-router";

/**
 * Luồng Base: menu “Tạo OKR” dẫn vào đây → mở modal wizard và quay lại cây mục tiêu.
 */
export default function OkrCreatePage() {
	const navigate = useNavigate();
	const setOpen = useOkrUiStore((s) => s.setCreateModalOpen);

	useEffect(() => {
		setOpen(true);
		navigate("/okr/tree", { replace: true });
	}, [navigate, setOpen]);

	return (
		<div className="flex min-h-[200px] items-center justify-center">
			<Spin tip="Đang mở form tạo mục tiêu…" />
		</div>
	);
}
