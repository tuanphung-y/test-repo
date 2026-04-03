import { usePathname } from "@admin-dashboard/router/hooks";
import { BASE_GOAL_GREEN } from "@admin-dashboard/pages/okr/base-goal-theme";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import { useOkrUiStore } from "@admin-dashboard/store/okrUiStore";
import { Button, Select } from "antd";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { shallow } from "zustand/shallow";
import OkrCreateWizardModal from "./OkrCreateWizard";

type Props = {
	extra?: React.ReactNode;
	/** Mặc định hiện nút Create trên toolbar; trang con (vd. Goal tree) có thể tắt và dùng nút riêng. */
	showToolbarCreate?: boolean;
	/** Mặc định hiện chọn chu kỳ bên trái toolbar; tắt khi trang con tự đặt chu kỳ (vd. Goal tree). */
	showShellPeriod?: boolean;
	/** Bỏ viền/đổ bóng khung vùng nội dung — chỉ còn một khung toolbar phía trên. */
	bareContent?: boolean;
	/** Toolbar không viền/không shadow, ít padding — nhiều chỗ cho nội dung (vd. Goal tree). */
	compactToolbar?: boolean;
	children: React.ReactNode;
};

export default function OkrShell({
	extra,
	showToolbarCreate = true,
	showShellPeriod = true,
	bareContent = false,
	compactToolbar = false,
	children,
}: Props) {
	const { t } = useTranslation();
	const pathname = usePathname();
	const setCreateModalOpen = useOkrUiStore((s) => s.setCreateModalOpen);
	const { periods, currentPeriod, setCurrentPeriod } = useOKRSpaceStore(
		(s) => ({
			periods: s.periods,
			currentPeriod: s.currentPeriod,
			setCurrentPeriod: s.setCurrentPeriod,
		}),
		shallow,
	);

	const hideChrome = useMemo(() => {
		const p = pathname.replace(/\/+$/, "");
		return p.includes("/okr/objective/");
	}, [pathname]);

	const periodOptions = useMemo(
		() => periods.map((p) => ({ label: p.label, value: p.id })),
		[periods],
	);

	if (hideChrome) {
		return (
			<div className="flex h-[calc(100vh-108px)] overflow-hidden bg-white">
				<div className="min-w-0 flex-1 bg-white px-2 py-3 sm:px-4">
					<div className="h-full min-h-0 overflow-y-auto">{children}</div>
				</div>
			</div>
		);
	}

	return (
		<div className="okr-base-goal-shell flex h-[calc(100vh-108px)] overflow-hidden bg-white">
			{/*
			  px-2 khớp với thanh tab (multi-tabs ul: px-2) + padding ngang main (px-1 / sm:p-1.5)
			  để viền khung toolbar thẳng dọc với mép trái/phải vùng tab.
			*/}
			<div className={`flex min-w-0 flex-1 flex-col bg-white px-2 ${compactToolbar ? "py-2" : "py-3"}`}>
				<div
					className={
						compactToolbar
							? "mb-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1.5 px-0 py-0"
							: "mb-3 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm"
					}
				>
					{showShellPeriod ? (
						<Select
							size="small"
							className="min-w-[180px] shrink-0"
							value={currentPeriod}
							onChange={(v) => setCurrentPeriod(v)}
							options={periodOptions}
							aria-label="Chu kỳ OKR"
						/>
					) : null}
					{extra ? (
						<div
							className={`flex min-w-0 flex-wrap items-center gap-2 ${showShellPeriod ? "flex-1" : "w-full flex-1"}`}
						>
							{extra}
						</div>
					) : null}
					{showToolbarCreate ? (
						<Button
							type="primary"
							size="small"
							className="okr-base-goal-btn-primary shrink-0 sm:ml-auto"
							onClick={() => setCreateModalOpen(true)}
						>
							{t("sys.okrGoal.createNew")}
						</Button>
					) : null}
				</div>

				<OkrCreateWizardModal />

				<div
					className={
						bareContent
							? /* overflow-visible: cho trang con (Goal tree) full-bleed thanh cuộn sát mép */
								"min-h-0 min-w-0 flex-1 overflow-visible bg-transparent"
							: "min-h-0 min-w-0 flex-1 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
					}
				>
					{children}
				</div>
			</div>

			<style>{`
				.okr-base-goal-shell .okr-base-goal-btn-primary {
					background-color: ${BASE_GOAL_GREEN} !important;
					border-color: ${BASE_GOAL_GREEN} !important;
				}
				.okr-base-goal-shell .okr-base-goal-btn-primary:hover {
					filter: brightness(1.06);
				}
			`}</style>
		</div>
	);
}
