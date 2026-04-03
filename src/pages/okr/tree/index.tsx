import { BASE_GOAL_GREEN } from "@admin-dashboard/pages/okr/base-goal-theme";
import { MinusOutlined, PlusOutlined } from "@ant-design/icons";
import { useOkrUiStore } from "@admin-dashboard/store/okrUiStore";
import { useOKRSpaceStore, type OKRSpaceStore } from "@admin-dashboard/store/okrSpaceStore";
import type { Objective, OKRLevel, OKRStatus } from "#admin-dashboard/okr-space";
import { Button, Form, Input, Modal, Segmented, Select, Tooltip, message } from "antd";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { shallow } from "zustand/shallow";
import OkrObjectiveDrawer from "../components/OkrObjectiveDrawer";
import OkrShell from "../components/OkrShell";

// ─── Layout constants ─────────────────────────────────────────────────────────
const CARD_W = 264;
const COL_GAP = 52;
const CONNECTOR_H = 36; // half height of SVG: stem above rail + drop below rail
const LINE_COLOR = "#94a3b8";
const LINE_W = 2;
/** Bán kính bo góc đường nối (SVG path) — nhỏ hơn nửa khoảng cách giữa các nút */
const CONNECTOR_CORNER_R = 8;

// ─── Helpers ──────────────────────────────────────────────────────────────────
function inferChildLevel(parent: Objective): Extract<OKRLevel, "department" | "individual"> {
  return parent.level === "company" ? "department" : "individual";
}

function usersForNewChild(
  parent: Objective,
  users: { id: string; departmentId: string }[],
): { id: string; departmentId: string }[] {
  if (parent.level === "department" && parent.ownerType === "department")
    return users.filter((u) => u.departmentId === parent.ownerId);
  if (parent.ownerType === "user") {
    const deptId = users.find((u) => u.id === parent.ownerId)?.departmentId;
    if (!deptId) return users;
    return users.filter((u) => u.departmentId === deptId);
  }
  return users;
}

function statusColor(status: OKRStatus): string {
  const m: Record<string, string> = {
    on_track: "#16a34a", at_risk: "#d97706",
    behind: "#dc2626", completed: "#2563eb", not_started: "#6b7280",
  };
  return m[status] ?? "#6b7280";
}

function statusLabel(status: OKRStatus): string {
  const m: Record<string, string> = {
    on_track: "On track", at_risk: "At risk",
    behind: "Behind", completed: "Done", not_started: "Not started",
  };
  return m[status] ?? status;
}

function levelMeta(level: OKRLevel) {
  if (level === "company")    return { label: "Company",    bg: "#ede9fe", text: "#5b21b6", dot: "#7c3aed" };
  if (level === "department") return { label: "Department", bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" };
  return                              { label: "Individual", bg: "#dcfce7", text: "#166534", dot: "#22c55e" };
}

function ownerName(
  obj: Objective,
  users: { id: string; name: string }[],
  departments: { id: string; name: string }[],
): string {
  if (obj.ownerType === "user") return users.find((u) => u.id === obj.ownerId)?.name ?? obj.ownerId;
  return departments.find((d) => d.id === obj.ownerId)?.name ?? obj.ownerId;
}

// ─── OKR Card ─────────────────────────────────────────────────────────────────
function OkrCard({
  obj, users, departments,
}: {
  obj: Objective;
  users: { id: string; name: string }[];
  departments: { id: string; name: string }[];
}) {
  const setDrawer = useOkrUiStore((s) => s.setTreeDrawerObjectiveId);
  const col = statusColor(obj.status);
  const lm = levelMeta(obj.level);

  return (
    <button
      type="button"
      style={{ width: CARD_W }}
      onClick={() => setDrawer(obj.id)}
      className="group relative box-border overflow-hidden rounded-xl border border-slate-200 bg-white text-left shadow-sm transition-all duration-150 hover:shadow-md hover:border-slate-300"
    >
      {/* Left accent stripe — subtle 3px colored bar */}
      <span
        className="pointer-events-none absolute inset-y-0 left-0 w-[3px]"
        style={{ background: col }}
      />

      <div className="box-border flex min-w-0 flex-col items-stretch pl-4 pr-3.5 py-3">
        {/* Level badge + period */}
        <div className="mb-2 flex items-center justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.06] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            style={{ background: lm.bg, color: lm.text }}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: lm.dot }} />
            {lm.label}
          </span>
          <span className="rounded-full bg-slate-100/90 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-slate-600 ring-1 ring-slate-200/80">
            {obj.period}
          </span>
        </div>

        {/* Title */}
        <p className="line-clamp-2 min-h-[34px] text-[12.5px] font-semibold leading-snug text-gray-800">
          {obj.title}
        </p>

        {/* Owner */}
        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[9px] font-bold uppercase text-slate-600">
            {ownerName(obj, users, departments).charAt(0)}
          </span>
          <span className="truncate text-[11px] font-medium text-slate-700">
            {ownerName(obj, users, departments)}
          </span>
        </div>

        {/* Progress */}
        <div className="mt-2.5">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] font-semibold text-slate-500">Progress</span>
            <span className="text-[11px] font-bold tabular-nums" style={{ color: col }}>
              {obj.progress}%
            </span>
          </div>
          <div className="h-[5px] w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${obj.progress}%`, background: col }}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-2 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <span className="text-[10px] font-semibold text-slate-500">KR</span>
            <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-slate-100 px-1 text-[10px] font-bold text-slate-700">
              {obj.keyResults.length}
            </span>
          </span>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
            style={{ background: `${col}1a`, color: col }}
          >
            {statusLabel(obj.status)}
          </span>
        </div>
      </div>
    </button>
  );
}

// ─── HierarchyBranch ──────────────────────────────────────────────────────────
/**
 * Bố cục mép trái: thẻ cha và hàng con cùng cột x=0 trong nhánh; parentCX = CARD_W/2;
 * đường nối xuống con trùng tâm mép trái thẻ (childCX = offset + CARD_W/2).
 * SVG y=0 dưới khối card+Add; y=svgH tại đỉnh thẻ con.
 */
function HierarchyBranch({
  obj, filtered, users, departments, onRequestAdd,
}: {
  obj: Objective;
  filtered: Objective[];
  users: { id: string; name: string; departmentId: string }[];
  departments: { id: string; name: string }[];
  onRequestAdd: (parent: Objective) => void;
}) {
  const children = useMemo(() => filtered.filter((o) => o.parentId === obj.id), [filtered, obj.id]);
  const n = children.length;

  const childrenByParent = useMemo(() => {
    const map = new Map<string, Objective[]>();
    for (const item of filtered) {
      if (!item.parentId) continue;
      const b = map.get(item.parentId) ?? [];
      b.push(item);
      map.set(item.parentId, b);
    }
    return map;
  }, [filtered]);

  const leafCount = useMemo(() => {
    const memo = new Map<string, number>();
    const calc = (id: string): number => {
      if (memo.has(id)) return memo.get(id)!;
      const kids = childrenByParent.get(id) ?? [];
      if (!kids.length) { memo.set(id, 1); return 1; }
      const t = kids.reduce((s, k) => s + calc(k.id), 0);
      memo.set(id, t); return t;
    };
    return calc;
  }, [childrenByParent]);

  const subtreeWidths = children.map((c) =>
    Math.max(CARD_W, leafCount(c.id) * (CARD_W + COL_GAP) - COL_GAP),
  );
  const rowWidth = subtreeWidths.reduce((s, w) => s + w, 0) + Math.max(0, n - 1) * COL_GAP;
  const branchWidth = Math.max(CARD_W, rowWidth);

  // Trục dọc mép trái: thẻ cha và các thẻ con căn mép trái cùng một cột (x=0 trong nhánh).
  const parentCX = CARD_W / 2;

  /** Hàng con bắt đầu cùng cột với mép trái thẻ cha — không căn giữa branch. */
  const rowStart = 0;

  // Tâm thẻ con theo mép trái cột (CARD_W), không theo giữa ô subtree rộng.
  const childCXs = useMemo(() => {
    const cxs: number[] = [];
    let x = rowStart;
    for (let i = 0; i < n; i++) {
      cxs.push(x + CARD_W / 2);
      x += subtreeWidths[i] + COL_GAP;
    }
    return cxs;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowStart, n, subtreeWidths.join(",")]);

  const svgH = CONNECTOR_H * 2;
  const railY = CONNECTOR_H;
  const rr = CONNECTOR_CORNER_R;

  const connectorPaths = useMemo(() => {
    if (n === 0) return [] as string[];
    const paths: string[] = [];
    if (n === 1) {
      const cx = childCXs[0];
      paths.push(`M ${cx} 0 L ${cx} ${railY - rr} Q ${cx} ${railY} ${cx} ${railY + rr} L ${cx} ${svgH}`);
      return paths;
    }
    paths.push(
      `M ${parentCX} 0 L ${parentCX} ${railY - rr} Q ${parentCX} ${railY} ${parentCX + rr} ${railY}`,
    );
    for (let i = 0; i < n - 1; i++) {
      const x0 = childCXs[i] + rr;
      const x1 = childCXs[i + 1] - rr;
      if (x1 >= x0) paths.push(`M ${x0} ${railY} L ${x1} ${railY}`);
    }
    for (let i = 0; i < n; i++) {
      const cx = childCXs[i];
      paths.push(`M ${cx - rr} ${railY} Q ${cx} ${railY} ${cx} ${railY + rr} L ${cx} ${svgH}`);
    }
    return paths;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- childCXs từ useMemo theo subtreeWidths
  }, [n, parentCX, railY, svgH, childCXs.join(","), CONNECTOR_CORNER_R]);

  return (
    <div style={{ width: branchWidth, display: "inline-flex", flexDirection: "column", alignItems: "flex-start" }}>

      {/* Card block — cùng mép trái với cột con (alignItems flex-start trên nhánh) */}
      <div style={{ width: CARD_W, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <OkrCard obj={obj} users={users} departments={departments} />

        {/* ADD button — blue, left-aligned under card, stays inside card-width column */}
        <button
          type="button"
          onClick={(e) => { e.preventDefault(); e.stopPropagation(); onRequestAdd(obj); }}
          className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm transition hover:bg-blue-700 active:scale-95"
        >
          <span className="text-sm leading-none font-light">+</span>
          Add
        </button>
      </div>

      {/* SVG connector — rendered AFTER card block, y=0 is flush with bottom of card block */}
      {n > 0 && (
        <>
          <svg
            width={branchWidth}
            height={svgH}
            style={{ display: "block", flexShrink: 0, overflow: "visible", marginTop: 0 }}
          >
            {connectorPaths.map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={LINE_COLOR}
                strokeWidth={LINE_W}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>

          {/* Children row — left edge at rowStart so CXs match SVG coords */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              flexWrap: "nowrap",
              alignItems: "flex-start",
              gap: COL_GAP,
              width: rowWidth,
              marginLeft: rowStart,
              alignSelf: "flex-start",
            }}
          >
            {children.map((child, idx) => (
              <div key={child.id} style={{ width: subtreeWidths[idx], flexShrink: 0, display: "flex", justifyContent: "flex-start" }}>
                <HierarchyBranch
                  obj={child}
                  filtered={filtered}
                  users={users}
                  departments={departments}
                  onRequestAdd={onRequestAdd}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Add Child Modal ──────────────────────────────────────────────────────────
type AddChildModalProps = {
  open: boolean;
  parent: Objective | null;
  departments: { id: string; name: string }[];
  users: { id: string; name: string; departmentId: string }[];
  addObjective: OKRSpaceStore["addObjective"];
  onClose: () => void;
};

function AddChildOkrModal({ open, parent, departments, users, addObjective, onClose }: AddChildModalProps) {
  const [form] = Form.useForm<{ title: string; objectiveStatement?: string; ownerId: string; krTitle?: string }>();
  const childLevel = parent ? inferChildLevel(parent) : "department";

  useEffect(() => {
    if (!open || !parent) return;
    const opts = childLevel === "department" ? departments : usersForNewChild(parent, users);
    form.setFieldsValue({ title: "", objectiveStatement: "", ownerId: (opts[0] as any)?.id ?? "", krTitle: "" });
  }, [open, parent, childLevel, departments, users, form]);

  const handleSubmit = async () => {
    if (!parent) return;
    try {
      const v = await form.validateFields();
      const level = inferChildLevel(parent);
      const ownerType = level === "department" ? "department" : "user";
      const krId = `kr-${crypto.randomUUID?.() ?? Date.now()}`;
      const krTitle = (v.krTitle || "").trim() || "Tiến độ chính";
      addObjective({
        title: v.title.trim(), description: "",
        objectiveStatement: (v.objectiveStatement || v.title).trim(),
        realizationPlan: "", docLinks: [],
        level, ownerType, ownerId: v.ownerId,
        parentId: parent.id, relatedObjectiveIds: [],
        period: parent.period, startDate: parent.startDate, endDate: parent.endDate,
        visibility: parent.visibility, sharedWith: [],
        status: "not_started", progress: 0,
        keyResults: [{
          id: krId, objectiveId: "", title: krTitle,
          type: "percentage", startValue: 0, targetValue: 100,
          currentValue: 0, unit: "%", weightPercent: 100,
          reportFrequency: { kind: "weekly", everyWeeks: 1 },
          collaboratorIds: [], progress: 0, dueDate: parent.endDate, checkIns: [],
        }],
      });
      message.success("Đã thêm OKR");
      onClose();
    } catch { /* validation */ }
  };

  return (
    <Modal
      title={parent ? `Thêm OKR dưới "${parent.title.slice(0, 48)}${parent.title.length > 48 ? "…" : ""}"` : "Thêm OKR"}
      open={open} onCancel={onClose} onOk={handleSubmit}
      okText="Lưu" cancelText="Huỷ" destroyOnClose centered
    >
      <Form form={form} layout="vertical" className="mt-2">
        <Form.Item name="title" label="Tên mục tiêu" rules={[{ required: true, message: "Nhập tên OKR" }]}>
          <Input placeholder="VD: Cải thiện mức độ hài lòng với bộ phận hỗ trợ" />
        </Form.Item>
        <Form.Item name="objectiveStatement" label="Mô tả mục tiêu (tuỳ chọn)">
          <Input.TextArea rows={2} placeholder="Ngắn gọn, đo lường được" />
        </Form.Item>
        {parent && childLevel === "department" ? (
          <Form.Item name="ownerId" label="Phòng ban (owner)" rules={[{ required: true, message: "Chọn phòng ban" }]}>
            <Select showSearch optionFilterProp="label" options={departments.map((d) => ({ label: d.name, value: d.id }))} />
          </Form.Item>
        ) : parent ? (
          <Form.Item name="ownerId" label="Thành viên (owner)" rules={[{ required: true, message: "Chọn thành viên" }]}>
            <Select showSearch optionFilterProp="label" options={usersForNewChild(parent, users).map((u) => ({ label: (u as any).name, value: u.id }))} />
          </Form.Item>
        ) : null}
        <Form.Item name="krTitle" label="Tên Key Result đầu tiên (tuỳ chọn)">
          <Input placeholder="VD: CSAT đạt 90%" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

// ─── List view ────────────────────────────────────────────────────────────────
function TreeListView({ filtered, users, departments }: {
  filtered: Objective[];
  users: { id: string; name: string }[];
  departments: { id: string; name: string }[];
}) {
  return (
    <div className="space-y-1.5 px-0 pb-4 pt-2">
      {filtered.map((o) => {
        const col = statusColor(o.status);
        const lm = levelMeta(o.level);
        return (
          <div
            key={o.id}
            onClick={() => useOkrUiStore.getState().setTreeDrawerObjectiveId(o.id)}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm transition hover:border-slate-300 hover:bg-slate-50"
          >
            <span
              className="w-20 shrink-0 rounded-md px-2 py-0.5 text-center text-[10px] font-bold uppercase tracking-wider"
              style={{ background: lm.bg, color: lm.text }}
            >
              {lm.label}
            </span>
            <div className="flex-1 text-[13px] font-semibold text-gray-800">{o.title}</div>
            <div className="w-32 shrink-0 truncate text-[11px] font-semibold text-slate-600">
              {ownerName(o, users, departments)}
            </div>
            <div className="w-36 shrink-0">
              <div className="mb-1 flex justify-between text-[10px]">
                <span className="font-semibold text-slate-500">Progress</span>
                <span style={{ color: col }} className="font-bold">{o.progress}%</span>
              </div>
              <div className="h-[5px] w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full" style={{ width: `${o.progress}%`, background: col }} />
              </div>
            </div>
            <span
              className="shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
              style={{ background: `${col}1a`, color: col }}
            >
              {statusLabel(o.status)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function OkrTreePage() {
  const [searchParams] = useSearchParams();
  const [deptId, setDeptId] = useState<string>("all");
  const [status, setStatus] = useState<OKRStatus | "all">("all");
  const initialView = searchParams.get("view") === "tree" ? "tree" : "hierarchy";
  const [viewMode, setViewMode] = useState<"hierarchy" | "tree">(initialView);
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [addChildParent, setAddChildParent] = useState<Objective | null>(null);

  const { users, departments, periods, currentPeriod, setCurrentPeriod, getVisibleObjectives, addObjective } =
    useOKRSpaceStore(
      (s) => ({
        users: s.users,
        departments: s.departments,
        periods: s.periods,
        currentPeriod: s.currentPeriod,
        setCurrentPeriod: s.setCurrentPeriod,
        getVisibleObjectives: s.getVisibleObjectives,
        addObjective: s.addObjective,
      }),
      shallow,
    );

  const periodOptions = useMemo(() => periods.map((p) => ({ label: p.label, value: p.id })), [periods]);

  const visible = useMemo(
    () => getVisibleObjectives({ periodId: currentPeriod }),
    [getVisibleObjectives, currentPeriod],
  );

  const filtered = useMemo(() => {
    return visible.filter((o) => {
      if (status !== "all" && o.status !== status) return false;
      if (deptId === "all") return true;
      if (o.level === "company") return true;
      if (o.ownerType === "department") return o.ownerId === deptId;
      return users.find((u) => u.id === o.ownerId)?.departmentId === deptId;
    });
  }, [visible, status, deptId, users]);

  const company = filtered.find((o) => o.level === "company");

  const treeToolbar = (
    <div className="okr-tree-toolbar flex w-full min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
      <div className="min-w-0 shrink-0">
        <div className="text-[13px] font-bold leading-none text-gray-900">Company OKRs</div>
      </div>
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
        <Select
          size="small"
          className="okr-tree-select min-w-[140px] sm:min-w-[168px]"
          value={currentPeriod}
          onChange={(v) => setCurrentPeriod(v)}
          options={periodOptions}
          aria-label="Chu kỳ OKR"
        />
        <Select
          size="small"
          value={deptId}
          onChange={setDeptId}
          options={[{ label: "All teams", value: "all" }, ...departments.map((d) => ({ label: d.name, value: d.id }))]}
          className="okr-tree-select min-w-[130px]"
        />
        <Select
          size="small"
          value={status}
          onChange={(v) => setStatus(v as OKRStatus | "all")}
          options={[
            { label: "All status", value: "all" },
            { label: "On track", value: "on_track" },
            { label: "At risk", value: "at_risk" },
            { label: "Behind", value: "behind" },
            { label: "Completed", value: "completed" },
          ]}
          className="okr-tree-select min-w-[120px]"
        />
        <Segmented
          size="small"
          className="okr-tree-segmented"
          options={[{ label: "Hierarchy", value: "hierarchy" }, { label: "List", value: "tree" }]}
          value={viewMode}
          onChange={(v) => setViewMode(v as "hierarchy" | "tree")}
        />
        <Button
          type="primary"
          size="small"
          className="okr-tree-add-btn border-0 px-4 font-semibold shadow-sm ring-1 ring-emerald-600/20 transition hover:brightness-105 hover:shadow"
          style={{ background: BASE_GOAL_GREEN, borderColor: BASE_GOAL_GREEN }}
          onClick={() => useOkrUiStore.getState().setCreateModalOpen(true)}
        >
          + Add OKR
        </Button>
      </div>
    </div>
  );

  return (
    <OkrShell
      showToolbarCreate={false}
      showShellPeriod={false}
      bareContent
      compactToolbar
      extra={treeToolbar}
    >
      <div className="flex h-full min-h-0 flex-col overflow-hidden bg-slate-50">
        {viewMode === "hierarchy" ? (
          /*
            Full-bleed scroll: bù padding main (px-1 / sm:p-1.5) + cột shell (px-2) để track cuộn
            sát mép vùng nội dung. Lớp trong khôi phục px tương ứng để cây vẫn thẳng hàng toolbar.
            Dưới: bù py shell (0.5rem) + đáy main (0.25rem) ≈ mb-3.
          */
          <div
            className="relative min-h-0 flex-1 overflow-auto overscroll-contain
              -mx-3 mb-3 w-[calc(100%+1.5rem)] max-w-none
              sm:-mx-[0.875rem] sm:mb-[0.875rem] sm:w-[calc(100%+1.75rem)]"
          >
            {/* Sticky + float + h-0: nút zoom dính mép cuộn, không chiếm chiều cao hàng */}
            <div className="sticky top-2 z-40 float-right clear-right h-0 w-full overflow-visible">
              <div className="pointer-events-none flex justify-end pr-2 pt-1 sm:pr-[0.875rem]">
                <Tooltip title={`${zoomPercent}%`}>
                  <span className="pointer-events-auto inline-flex overflow-hidden rounded-full border border-slate-200/90 bg-white/95 shadow-md shadow-slate-900/10 ring-1 ring-slate-900/[0.04] backdrop-blur-sm">
                    <Button
                      type="text"
                      size="small"
                      className="!rounded-none !px-2.5"
                      icon={<MinusOutlined />}
                      onClick={() => setZoomPercent((p) => Math.max(50, p - 10))}
                      aria-label="Thu nhỏ"
                    />
                    <Button
                      type="text"
                      size="small"
                      className="!rounded-none !border-0 !border-l !border-solid !border-slate-200 !px-2.5"
                      icon={<PlusOutlined />}
                      onClick={() => setZoomPercent((p) => Math.min(150, p + 10))}
                      aria-label="Phóng to"
                    />
                  </span>
                </Tooltip>
              </div>
            </div>
            <div className="clear-both relative min-h-full px-3 pb-8 pt-2 sm:px-[0.875rem] sm:pb-8 sm:pt-2">
              <div className="flex w-max min-w-full justify-start">
                <div
                  className="inline-block max-w-none"
                  style={{
                    zoom: zoomPercent / 100,
                  }}
                >
                  {company ? (
                    <HierarchyBranch
                      obj={company}
                      filtered={filtered}
                      users={users}
                      departments={departments}
                      onRequestAdd={setAddChildParent}
                    />
                  ) : (
                    <div className="py-20 text-center text-sm font-semibold text-slate-400">
                      Không có mục tiêu cấp công ty trong kỳ này.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div
            className="min-h-0 flex-1 overflow-auto overscroll-contain py-2
              -mx-3 mb-3 w-[calc(100%+1.5rem)] max-w-none
              sm:-mx-[0.875rem] sm:mb-[0.875rem] sm:w-[calc(100%+1.75rem)]"
          >
            <div className="px-3 sm:px-[0.875rem]">
              <TreeListView filtered={filtered} users={users} departments={departments} />
            </div>
          </div>
        )}
      </div>

      <AddChildOkrModal
        open={addChildParent !== null}
        parent={addChildParent}
        departments={departments}
        users={users}
        addObjective={addObjective}
        onClose={() => setAddChildParent(null)}
      />
      <OkrObjectiveDrawer />

      <style>{`
        .okr-tree-toolbar .okr-tree-select.ant-select .ant-select-selector {
          border-radius: 9999px !important;
          min-height: 30px !important;
          padding-left: 12px !important;
          padding-right: 28px !important;
          border-color: rgb(226 232 240) !important;
          box-shadow: 0 1px 2px rgb(15 23 42 / 0.04) !important;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .okr-tree-toolbar .okr-tree-select.ant-select:hover .ant-select-selector {
          border-color: rgb(203 213 225) !important;
          box-shadow: 0 1px 3px rgb(15 23 42 / 0.06) !important;
        }
        .okr-tree-toolbar .okr-tree-select.ant-select-focused .ant-select-selector {
          border-color: ${BASE_GOAL_GREEN} !important;
          box-shadow: 0 0 0 2px rgb(0 150 109 / 0.12) !important;
        }
        .okr-tree-toolbar .okr-tree-segmented.ant-segmented {
          border-radius: 9999px !important;
          padding: 2px !important;
          background: rgb(241 245 249) !important;
          border: 1px solid rgb(226 232 240) !important;
          box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.6);
        }
        .okr-tree-toolbar .okr-tree-segmented.ant-segmented .ant-segmented-item {
          border-radius: 9999px !important;
          font-weight: 600;
          transition: background 0.15s ease, color 0.15s ease;
        }
        .okr-tree-toolbar .okr-tree-segmented.ant-segmented .ant-segmented-item-selected {
          background: #fff !important;
          box-shadow: 0 1px 2px rgb(15 23 42 / 0.06);
        }
        .okr-tree-toolbar .okr-tree-add-btn.ant-btn-primary {
          border-radius: 9999px !important;
        }
      `}</style>
    </OkrShell>
  );
}