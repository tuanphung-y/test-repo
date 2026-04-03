import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** UI + ngữ cảnh chu kỳ Base Goal (base.vn) */
type OkrUiState = {
	createModalOpen: boolean;
	setCreateModalOpen: (open: boolean) => void;
	treeDrawerObjectiveId: string | null;
	setTreeDrawerObjectiveId: (id: string | null) => void;
	/** Chu kỳ đang xem — mọi tab dùng chung */
	activeCycleId: string | "all";
	setActiveCycleId: (id: string | "all") => void;
	/** Base Goal: OKR vs KPI */
	goalFrameworkFilter: "all" | "okr" | "kpi";
	setGoalFrameworkFilter: (v: "all" | "okr" | "kpi") => void;
};

export const useOkrUiStore = create<OkrUiState>()(
	persist(
		(set) => ({
			createModalOpen: false,
			setCreateModalOpen: (open) => set({ createModalOpen: open }),
			treeDrawerObjectiveId: null,
			setTreeDrawerObjectiveId: (id) => set({ treeDrawerObjectiveId: id }),
			activeCycleId: "all",
			setActiveCycleId: (id) => set({ activeCycleId: id }),
			goalFrameworkFilter: "all",
			setGoalFrameworkFilter: (v) => set({ goalFrameworkFilter: v }),
		}),
		{
			name: "okr-workspace",
			storage: createJSONStorage(() => localStorage),
			partialize: (s) => ({
				activeCycleId: s.activeCycleId,
				goalFrameworkFilter: s.goalFrameworkFilter,
			}),
		},
	),
);
