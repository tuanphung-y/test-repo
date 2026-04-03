import { useOkrUiStore } from "@admin-dashboard/store/okrUiStore";
import { useOKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import {
	Alert,
	Button,
	Collapse,
	DatePicker,
	Form,
	Input,
	InputNumber,
	Modal,
	Select,
	Space,
	Steps,
	Tooltip,
	Typography,
	message,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useMemo, useState } from "react";
import { shallow } from "zustand/shallow";
import type { KRType, ObjectiveVisibility, ReportFrequency, ShareTarget } from "#admin-dashboard/okr-space";

const { Text } = Typography;

const KR_TYPES: { label: string; value: KRType }[] = [
	{ label: "Số", value: "number" },
	{ label: "%", value: "percentage" },
	{ label: "Tiền tệ", value: "currency" },
	{ label: "Nhị phân", value: "boolean" },
];

/** Gợi ý cấp OKR (tham chiếu mô hình 1Office / đa tầng). */
const OKR_LEVEL_HELP: { value: string; label: string; meaning: string }[] = [
	{
		value: "company",
		label: "Công ty",
		meaning: "Mục tiêu chiến lược toàn tổ chức; thường do lãnh đạo cấp cao/đơn vị kế hoạch phụ trách.",
	},
	{
		value: "department",
		label: "Phòng ban",
		meaning: "Kết quả theo phòng ban; bám OKR công ty / đơn vị mẹ, giao cho giám đốc khối.",
	},
	{
		value: "team",
		label: "Team",
		meaning: "Nhóm làm việc nhỏ trong phòng; phù hợp squad/dự án chéo chức năng.",
	},
	{
		value: "unit",
		label: "Đơn vị",
		meaning: "Đơn vị kinh doanh / P&L / chi nhánh — rộng hơn team, hẹp hơn công ty.",
	},
	{
		value: "individual",
		label: "Cá nhân",
		meaning: "Cam kết cá nhân (thường owner là user); phải căn chỉnh OKR nhóm trên.",
	},
];

const defaultKrRow = () => ({
	title: "",
	type: "percentage" as KRType,
	startValue: 0,
	targetValue: 100,
	unit: "%",
	weightPercent: 100,
	formula: "",
	reportKind: "weekly",
	reportEvery: 1,
	reportLabel: "",
	collaboratorIds: [] as string[],
});

function buildFrequency(kind: string, every: number, label?: string): ReportFrequency {
	if (kind === "monthly") return { kind: "monthly", everyMonths: Math.max(1, every || 1) };
	if (kind === "quarterly") return { kind: "quarterly", everyQuarters: Math.max(1, every || 1) };
	if (kind === "custom") return { kind: "custom", label: label || "Custom" };
	return { kind: "weekly", everyWeeks: Math.max(1, every || 1) };
}

export default function OkrCreateWizardModal() {
	const open = useOkrUiStore((s) => s.createModalOpen);
	const setOpen = useOkrUiStore((s) => s.setCreateModalOpen);
	const [form] = Form.useForm();
	const [step, setStep] = useState(0);

	const { users, departments, periods, currentPeriod, currentUserId, objectives, addObjective } =
		useOKRSpaceStore(
			(s) => ({
				users: s.users,
				departments: s.departments,
				periods: s.periods,
				currentPeriod: s.currentPeriod,
				currentUserId: s.currentUserId,
				objectives: s.objectives,
				addObjective: s.addObjective,
			}),
			shallow,
		);

	useEffect(() => {
		if (!open) {
			setStep(0);
			form.resetFields();
			return;
		}
		if (periods.length && users.length && departments.length) {
			const u = users.find((x) => x.id === currentUserId) ?? users[0]!;
			const dept = departments.find((d) => d.id === u.departmentId) ?? departments[0]!;
			const p = periods.find((x) => x.id === currentPeriod) ?? periods[0]!;
			form.setFieldsValue({
				period: p.id,
				level: "department",
				ownerType: "department",
				ownerId: dept.id,
				range: [dayjs(p.startDate), dayjs(p.endDate)],
				visibility: "private" as ObjectiveVisibility,
				sharedUserIds: [] as string[],
				sharedDeptIds: [] as string[],
				parentObjectiveLinks: [] as { objectiveId?: string; description?: string }[],
				relatedObjectiveIds: [] as string[],
				docLinks: [{ title: "", url: "" }],
				keyResults: [defaultKrRow()],
			});
		}
	}, [open, periods, users, departments, form, currentPeriod, currentUserId]);

	const values = Form.useWatch([], form) as Record<string, unknown> | undefined;
	const summary = useMemo(
		() =>
			(values ?? {}) as Partial<{
				title: string;
				objectiveStatement: string;
				level: string;
				period: string;
				keyResults: unknown[];
			}>,
		[values],
	);

	const next = async () => {
		try {
			if (step === 0) await form.validateFields(["title", "level", "period"]);
			if (step === 1) await form.validateFields(["objectiveStatement", "realizationPlan"]);
			if (step === 2) {
				const rows = form.getFieldValue("parentObjectiveLinks") ?? [];
				for (let i = 0; i < rows.length; i++) {
					await form.validateFields([["parentObjectiveLinks", i, "objectiveId"]]);
				}
				const links = rows.filter((x: { objectiveId?: string }) => !!x?.objectiveId);
				const ids = links.map((x: { objectiveId: string }) => x.objectiveId);
				if (ids.length !== new Set(ids).size) {
					message.warning("Các OKR cấp trên không được trùng nhau.");
					return;
				}
			}
			if (step === 3) {
				const krs = form.getFieldValue("keyResults") ?? [];
				if (!Array.isArray(krs) || krs.length === 0) {
					message.warning("Thêm ít nhất một Key Result");
					return;
				}
				for (let i = 0; i < krs.length; i++) {
					await form.validateFields([
						["keyResults", i, "title"],
						["keyResults", i, "type"],
						["keyResults", i, "startValue"],
						["keyResults", i, "targetValue"],
						["keyResults", i, "weightPercent"],
					]);
				}
			}
			if (step === 4) await form.validateFields(["range", "ownerType", "ownerId"]);
			if (step === 5) await form.validateFields(["visibility"]);
			setStep((s) => Math.min(5, s + 1));
		} catch {
			/* ant form hiển thị lỗi */
		}
	};

	const prev = () => setStep((s) => Math.max(0, s - 1));

	const finish = async () => {
		try {
			/* Dòng "OKR cấp trên" không chọn mục tiêu vẫn nằm trong form → validateFields() báo lỗi dù đã qua bước khác */
			const rawParentLinks = (form.getFieldValue("parentObjectiveLinks") ?? []) as {
				objectiveId?: string;
				description?: string;
			}[];
			form.setFieldsValue({
				parentObjectiveLinks: rawParentLinks.filter((x) => x?.objectiveId),
			});

			const v = await form.validateFields();

			const sharedWith: ShareTarget[] = [
				...(v.sharedUserIds ?? []).map((id: string) => ({ type: "user", id })),
				...(v.sharedDeptIds ?? []).map((id: string) => ({ type: "department", id })),
			];

			const r0 = v.range?.[0];
			const r1 = v.range?.[1];
			const d0 = r0 != null ? dayjs(r0) : null;
			const d1 = r1 != null ? dayjs(r1) : null;
			if (!d0?.isValid() || !d1?.isValid()) {
				message.error("Chọn khoảng thời gian (bắt đầu — kết thúc) ở bước «Thời gian & owner».");
				return;
			}
			const startDate = d0.format("YYYY-MM-DD");
			const endDate = d1.format("YYYY-MM-DD");

			const keyResults = (v.keyResults ?? []).map((kr: any) => ({
				title: kr.title,
				type: kr.type as KRType,
				startValue: Number(kr.startValue ?? 0),
				targetValue: Number(kr.targetValue ?? 0),
				currentValue: Number(kr.startValue ?? 0),
				unit: kr.unit ?? "",
				weightPercent: Number(kr.weightPercent ?? 0),
				formula: kr.formula ? String(kr.formula) : undefined,
				reportFrequency: buildFrequency(kr.reportKind, Number(kr.reportEvery ?? 1), kr.reportLabel),
				collaboratorIds: (kr.collaboratorIds ?? []) as string[],
				dueDate: endDate,
			}));

			const parentLinksRaw = (v.parentObjectiveLinks ?? []).filter(
				(x: { objectiveId?: string }) => !!x?.objectiveId,
			) as { objectiveId: string; description?: string }[];
			const parentObjectiveLinks = parentLinksRaw.map((x) => ({
				objectiveId: x.objectiveId,
				description: (x.description ?? "").trim() || undefined,
			}));
			const parentId = parentObjectiveLinks[0]?.objectiveId ?? null;

			const relatedObjectiveIds = ((v.relatedObjectiveIds ?? []) as string[]).filter(Boolean);

			addObjective({
				title: v.title,
				description: v.description ?? "",
				objectiveStatement: v.objectiveStatement,
				realizationPlan: v.realizationPlan ?? "",
				docLinks: (v.docLinks ?? []).filter((d: any) => d?.title && d?.url),
				level: v.level,
				ownerType: v.ownerType,
				ownerId: v.ownerId,
				parentId,
				parentObjectiveLinks: parentObjectiveLinks.length ? parentObjectiveLinks : undefined,
				relatedObjectiveIds,
				period: v.period,
				startDate,
				endDate,
				visibility: v.visibility as ObjectiveVisibility,
				sharedWith,
				status: "not_started",
				progress: 0,
				keyResults,
			});

			message.success("Đã tạo OKR");
			setOpen(false);
		} catch (err: unknown) {
			if (err && typeof err === "object" && "errorFields" in err) {
				const ef = (err as { errorFields?: { name: (string | number)[]; errors: string[] }[] }).errorFields;
				const first = ef?.[0];
				message.error(first?.errors?.[0] ?? "Vui lòng kiểm tra lại các bước (có trường chưa hợp lệ).");
				return;
			}
			if (err instanceof Error && err.message) {
				message.error(err.message);
				return;
			}
			console.error("[OkrCreateWizard] finish", err);
			message.error("Không thể tạo OKR. Vui lòng thử lại.");
		}
	};

	const periodId = form.getFieldValue("period") as string | undefined;
	const objectiveOptions = objectives
		.filter((o) => (periodId ? o.period === periodId : true))
		.map((o) => ({ label: o.title, value: o.id }));

	return (
		<Modal
			title="Tạo OKR mới"
			open={open}
			onCancel={() => setOpen(false)}
			width={820}
			footer={null}
			destroyOnClose
			centered
			wrapClassName="okr-base-goal-shell"
			classNames={{ body: "!p-0" }}
			styles={{ body: { paddingTop: 8, paddingBottom: 0 } }}
		>
			<Steps
				current={step}
				items={[
					{ title: "Tên & loại" },
					{ title: "Nội dung" },
					{ title: "Liên kết" },
					{ title: "Key Results" },
					{ title: "Thời gian & owner" },
					{ title: "Chia sẻ" },
				]}
				className="mb-4 px-6 pt-2"
				size="small"
			/>

			<Form form={form} layout="vertical" preserve className="okr-create-wizard-form">
				<div className="max-h-[min(52vh,420px)] overflow-y-auto overscroll-contain px-6 pb-2">
				{step === 0 ? (
					<>
						<Form.Item name="title" label="Tên OKR" rules={[{ required: true, message: "Nhập tên OKR" }]}>
							<Input placeholder="VD: Tăng qualified leads 60% so với Q3" />
						</Form.Item>
						<Space wrap className="w-full">
							<Form.Item name="level" label="Loại / cấp" rules={[{ required: true }]}>
								<Select
									style={{ width: 360 }}
									options={[
										{ label: "Công ty — mục tiêu toàn công ty", value: "company" },
										{ label: "Phòng ban — mục tiêu theo phòng ban", value: "department" },
										{ label: "Team — nhóm nhỏ trong phòng ban", value: "team" },
										{ label: "Đơn vị — đơn vị/khối", value: "unit" },
										{ label: "Cá nhân — person/individual", value: "individual" },
									]}
								/>
							</Form.Item>
							<Form.Item name="period" label="Chu kỳ" rules={[{ required: true }]}>
								<Select
									style={{ width: 320 }}
									options={periods.map((p) => ({ label: p.label, value: p.id }))}
								/>
							</Form.Item>
						</Space>
						<Collapse
							size="small"
							className="mb-3 bg-slate-50"
							items={[
								{
									key: "levels",
									label: "Có những loại cấp nào? Ý nghĩa từng loại",
									children: (
										<ul className="!mb-0 list-inside list-disc space-y-2 text-sm text-slate-600">
											{OKR_LEVEL_HELP.map((h) => (
												<li key={h.value}>
													<strong className="text-slate-800">{h.label}</strong> — {h.meaning}
												</li>
											))}
										</ul>
									),
								},
							]}
						/>
						<Form.Item name="description" label="Mô tả (ngắn)">
							<Input.TextArea rows={2} />
						</Form.Item>
					</>
				) : null}

				{step === 1 ? (
					<>
						<Alert
							type="info"
							showIcon
							className="mb-3"
							message="Nội dung & tài liệu (tham khảo quy trình 1Office)"
							description="Mục tiêu cần rõ đích đo lường; phần hiện thực hoá mô tả cách đạt. Link tài liệu trỏ tới tài nguyên công ty (wiki, drive, quy trình) để người liên quan mở đọc trực tiếp."
						/>
						<Form.Item name="objectiveStatement" label="Mục tiêu (Objective)" rules={[{ required: true }]}>
							<Input.TextArea rows={2} placeholder="Ngắn gọn, đo lường được" />
						</Form.Item>
						<Form.Item name="realizationPlan" label="Hiện thực hoá / kế hoạch thực hiện" rules={[{ required: true }]}>
							<Input.TextArea rows={3} placeholder="Cách đạt được mục tiêu — điểm then chốt, lộ trình…" />
						</Form.Item>
						<Form.List name="docLinks">
							{(fields, { add, remove }) => (
								<div className="space-y-2">
									<div className="flex items-center justify-between">
										<Text className="text-xs font-semibold uppercase tracking-wide text-slate-400">
											Link tài liệu công ty
										</Text>
										<Button size="small" onClick={() => add({ title: "", url: "" })}>
											Thêm link
										</Button>
									</div>
									{fields.map((f) => (
										<div key={f.key} className="flex flex-wrap gap-2">
											<Form.Item
												name={[f.name, "title"]}
												className="mb-0 flex-1"
												rules={[
													({ getFieldValue }) => ({
														validator(_, value) {
															const url = (getFieldValue(["docLinks", f.name, "url"]) ?? "").trim();
															const title = (value ?? "").trim();
															if (!title && !url) return Promise.resolve();
															if (title && !url) {
																return Promise.reject(new Error("Nhập URL khi đã có tên tài liệu"));
															}
															if (!title && url) {
																return Promise.reject(new Error("Nhập tên tài liệu khi đã có URL"));
															}
															return Promise.resolve();
														},
													}),
												]}
											>
												<Input placeholder="Tên tài liệu (tuỳ chọn nếu không dùng link)" />
											</Form.Item>
											<Form.Item
												name={[f.name, "url"]}
												className="mb-0 flex-1"
												rules={[
													({ getFieldValue }) => ({
														validator(_, value) {
															const title = (getFieldValue(["docLinks", f.name, "title"]) ?? "").trim();
															const url = (value ?? "").trim();
															if (!title && !url) return Promise.resolve();
															if (title && !url) {
																return Promise.reject(new Error("Nhập URL"));
															}
															if (!title && url) {
																return Promise.reject(new Error("Nhập tên tài liệu"));
															}
															return Promise.resolve();
														},
													}),
												]}
											>
												<Input placeholder="https://..." />
											</Form.Item>
											<Button danger onClick={() => remove(f.name)}>
												Xoá
											</Button>
										</div>
									))}
								</div>
							)}
						</Form.List>
					</>
				) : null}

				{step === 2 ? (
					<>
						<Alert
							type="info"
							showIcon
							className="mb-3"
							message="OKR cấp trên & liên kết"
							description={
								<>
									Có thể chọn <strong>nhiều OKR cấp trên</strong>; với mỗi OKR, ghi mô tả căn chỉnh (ví dụ:
									góp phần KR nào, phụ thuộc ra sao). Hàng <strong>đầu tiên</strong> trong danh sách là OKR cha
									trực tiếp trên <strong>biểu đồ cây</strong> (các hàng sau vẫn được lưu kèm mô tả). Liên kết
									chéo là OKR <strong>không thuộc đường cha</strong> nhưng liên quan nghiệp vụ.
								</>
							}
						/>
						<Form.List name="parentObjectiveLinks">
							{(fields, { add, remove }) => (
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<Text className="text-xs font-semibold uppercase tracking-wide text-slate-400">
											OKR cấp trên (nhiều dòng — dòng 1 = cha trên cây)
										</Text>
										<Button size="small" type="dashed" onClick={() => add({ objectiveId: undefined, description: "" })}>
											Thêm OKR cấp trên
										</Button>
									</div>
									{fields.length === 0 ? (
										<Text type="secondary" className="block text-sm">
											Chưa gắn cấp trên — OKR này sẽ là gốc trong phạm vi bạn tạo.
										</Text>
									) : null}
									{fields.map((f) => (
										<div key={f.key} className="rounded-lg border border-slate-100 bg-slate-50/80 p-3">
											<Form.Item
												name={[f.name, "objectiveId"]}
												label="OKR cấp trên"
												className="mb-2"
												rules={[{ required: true, message: "Chọn OKR" }]}
											>
												<Select
													allowClear
													showSearch
													optionFilterProp="label"
													placeholder="Chọn mục tiêu"
													options={objectiveOptions}
												/>
											</Form.Item>
											<Form.Item name={[f.name, "description"]} label="Mô tả liên kết / căn chỉnh với OKR này">
												<Input.TextArea rows={2} placeholder="Ví dụ: Hỗ trợ KR doanh thu Q4; phụ thuộc milestone X…" />
											</Form.Item>
											<div className="flex justify-end">
												<Button danger size="small" onClick={() => remove(f.name)}>
													Xoá dòng
												</Button>
											</div>
										</div>
									))}
								</div>
							)}
						</Form.List>
						<Form.Item
							name="relatedObjectiveIds"
							label="Liên kết chéo (OKR liên quan, không phải cha trực tiếp)"
							className="mt-4"
						>
							<Select mode="multiple" showSearch optionFilterProp="label" placeholder="Chọn OKR liên quan" options={objectiveOptions} />
						</Form.Item>
					</>
				) : null}

				{step === 3 ? (
					<Form.List name="keyResults">
						{(fields, { add, remove }) => (
							<div className="flex flex-col gap-3">
								{fields.map((field, index) => (
									<div key={field.key} className="rounded-lg border border-slate-100 p-3">
										<div className="mb-2 text-sm font-medium">KR {index + 1}</div>
										<Form.Item {...field} name={[field.name, "title"]} label="Mô tả kết quả chính (KR)" rules={[{ required: true }]}>
											<Input placeholder="Kết quả đo lường được" />
										</Form.Item>
										<Text type="secondary" className="mb-2 block text-xs">
											KR giá trị khởi điểm / mục tiêu và tần suất báo cáo — cấu hình tương tự module OKR 1Office (check-in định kỳ).
										</Text>
										<Space wrap>
											<Form.Item name={[field.name, "type"]} label="Loại giá trị" rules={[{ required: true }]}>
												<Select options={KR_TYPES} style={{ width: 150 }} />
											</Form.Item>
											<Form.Item name={[field.name, "unit"]} label="Đơn vị hiển thị">
												<Input style={{ width: 150 }} placeholder="VD: %, VNĐ, KH…" />
											</Form.Item>
											<Form.Item name={[field.name, "startValue"]} label="Giá trị khởi điểm">
												<InputNumber />
											</Form.Item>
											<Form.Item name={[field.name, "targetValue"]} label="Mục tiêu / đích">
												<InputNumber />
											</Form.Item>
											<Form.Item
												name={[field.name, "weightPercent"]}
												label={
													<span>
														Mức đóng góp (%){" "}
														<Tooltip title="Trọng số ảnh hưởng tiến độ tổng của Objectives; tổng các KR nên ~100%.">
															<span className="cursor-help text-slate-400">(?)</span>
														</Tooltip>
													</span>
												}
												rules={[{ required: true }]}
											>
												<InputNumber min={0} max={100} />
											</Form.Item>
										</Space>
										<Form.Item
											name={[field.name, "formula"]}
											label={
												<span>
													Kết quả / công thức (tuỳ chọn){" "}
													<Tooltip title="Nếu KR được tính từ chỉ số khác, ghi biểu thức hoặc mô tả cách tính (ví dụ: A/B*100).">
														<span className="cursor-help text-slate-400">(?)</span>
													</Tooltip>
												</span>
											}
										>
											<Input placeholder="VD: (doanh_thu_q4 / target_q4) * 100" />
										</Form.Item>
										<Space wrap className="w-full">
											<Form.Item name={[field.name, "reportKind"]} label="Tần suất báo cáo (check-in)">
												<Select
													style={{ width: 160 }}
													options={[
														{ label: "Hàng tuần", value: "weekly" },
														{ label: "Hàng tháng", value: "monthly" },
														{ label: "Hàng quý", value: "quarterly" },
														{ label: "Tuỳ chỉnh", value: "custom" },
													]}
												/>
											</Form.Item>
											<Form.Item name={[field.name, "reportEvery"]} label="Mỗi (n) kỳ">
												<InputNumber min={1} style={{ width: 120 }} />
											</Form.Item>
											<Form.Item name={[field.name, "reportLabel"]} label="Nhãn kỳ (khi chọn tuỳ chỉnh)">
												<Input style={{ width: 260 }} placeholder="VD: 2 tuần/lần" />
											</Form.Item>
										</Space>
										<Form.Item
											name={[field.name, "collaboratorIds"]}
											label="Cá nhân liên kết chéo / cộng tác KR"
											extra="Người được gắn thấy KR và có thể tham gia báo cáo (quyền chi tiết do hệ thống phân quyền quyết định)."
										>
											<Select mode="multiple" showSearch optionFilterProp="label" options={users.map((u) => ({ label: u.name, value: u.id }))} />
										</Form.Item>
										<div className="mt-2 flex justify-end">
											<Button danger onClick={() => remove(field.name)}>
												Xoá
											</Button>
										</div>
									</div>
								))}
								<Button type="dashed" onClick={() => add(defaultKrRow())} block>
									Thêm KR
								</Button>
							</div>
						)}
					</Form.List>
				) : null}

				{step === 4 ? (
					<>
						<Alert
							type="info"
							showIcon
							className="mb-3"
							message="Thời gian & owner (tham khảo 1Office)"
							description="Chọn ngày bắt đầu / kết thúc theo chu kỳ doanh nghiệp. OKR cá nhân: owner là người; OKR phòng ban/team/đơn vị/công ty: owner là đơn vị hoặc người đại diện tùy quy ước của bạn."
						/>
						<Form.Item name="range" label="Thời gian (bắt đầu — kết thúc)" rules={[{ required: true }]}>
							<DatePicker.RangePicker className="w-full" format="DD/MM/YYYY" />
						</Form.Item>
						<Space wrap className="w-full">
							<Form.Item name="ownerType" label="Owner type" rules={[{ required: true }]}>
								<Select style={{ width: 220 }} options={[{ label: "Phòng ban", value: "department" }, { label: "Cá nhân", value: "user" }]} />
							</Form.Item>
							<Form.Item shouldUpdate noStyle>
								{() => {
									const ot = form.getFieldValue("ownerType");
									return (
										<Form.Item name="ownerId" label="Owner" rules={[{ required: true }]} className="mb-0">
											<Select
												style={{ width: 420 }}
												showSearch
												optionFilterProp="label"
												options={ot === "user" ? users.map((u) => ({ label: u.name, value: u.id })) : departments.map((d) => ({ label: `${d.icon} ${d.name}`, value: d.id }))}
											/>
										</Form.Item>
									);
								}}
							</Form.Item>
						</Space>
					</>
				) : null}

				{step === 5 ? (
					<>
						<Alert
							type="info"
							showIcon
							className="mb-3"
							message="Phân quyền & chia sẻ (mô hình gần 1Office)"
							description="Mức visibility quyết định ai được xem mặc định. Danh sách share bổ sung cho phép mở cụ thể cho phòng ban hoặc cá nhân ngoài phạm vi mặc định."
						/>
						<Form.Item name="visibility" label="Phạm vi hiển thị" rules={[{ required: true }]}>
							<Select
								options={[
									{
										label: "Private — chỉ owner + người được chỉ định",
										value: "private",
									},
									{
										label: "Department — thành viên phòng ban liên quan",
										value: "department",
									},
									{
										label: "Company — toàn công ty (nội bộ)",
										value: "company",
									},
									{
										label: "Public — rộng nhất trong hệ thống",
										value: "public",
									},
								]}
							/>
						</Form.Item>
						<Form.Item name="sharedDeptIds" label="Chia sẻ thêm cho phòng ban">
							<Select mode="multiple" options={departments.map((d) => ({ label: `${d.icon} ${d.name}`, value: d.id }))} />
						</Form.Item>
						<Form.Item name="sharedUserIds" label="Chia sẻ thêm cho cá nhân">
							<Select mode="multiple" showSearch optionFilterProp="label" options={users.map((u) => ({ label: u.name, value: u.id }))} />
						</Form.Item>
						<div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-xs text-slate-600">
							Gợi ý: OKR cá nhân thường Private hoặc Department; OKR công ty thường Company. Kết hợp share danh sách để cố vấn/PMO theo dõi.
						</div>
					</>
				) : null}
				</div>

				<div className="flex justify-between border-t border-slate-100 bg-white px-6 py-3">
					<Button htmlType="button" onClick={prev} disabled={step === 0}>
						Quay lại
					</Button>
					<Space>
						<Button htmlType="button" onClick={() => setOpen(false)}>
							Đóng
						</Button>
						{step < 5 ? (
							<Button type="primary" htmlType="button" onClick={() => void next()}>
								Tiếp tục
							</Button>
						) : (
							<Button type="primary" htmlType="button" onClick={() => void finish()}>
								Tạo OKR
							</Button>
						)}
					</Space>
				</div>
			</Form>
		</Modal>
	);
}
