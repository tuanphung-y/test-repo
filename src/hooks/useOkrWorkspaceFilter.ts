import { useOkrUiStore } from "@admin-dashboard/store/okrUiStore";
import type { ListObjectivesFilter } from "@admin-dashboard/services/okr/okr-mock-service";
import { useMemo } from "react";
import { shallow } from "zustand/shallow";

/** Chu kỳ + OKR/KPI — đồng bộ OkrShell, gộp thêm field tại chỗ gọi listObjectives */
export function useOkrWorkspaceFilter(): Pick<
	ListObjectivesFilter,
	"cycleId" | "goalFramework"
> {
	const { activeCycleId, goalFrameworkFilter } = useOkrUiStore(
		(s) => ({
			activeCycleId: s.activeCycleId,
			goalFrameworkFilter: s.goalFrameworkFilter,
		}),
		shallow,
	);

	return useMemo(
		() => ({
			cycleId: activeCycleId === "all" ? undefined : activeCycleId,
			goalFramework:
				goalFrameworkFilter === "all" ? undefined : goalFrameworkFilter,
		}),
		[activeCycleId, goalFrameworkFilter],
	);
}
