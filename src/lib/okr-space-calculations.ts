import type { KeyResult, Objective, OKRStatus } from "#admin-dashboard/okr-space";

export function calcKRProgress(kr: Pick<KeyResult, "startValue" | "targetValue" | "currentValue">): number {
	if (kr.targetValue === kr.startValue) {
		return kr.currentValue >= kr.targetValue ? 100 : 0;
	}
	const progress =
		((kr.currentValue - kr.startValue) / (kr.targetValue - kr.startValue)) * 100;
	return Math.min(100, Math.max(0, Math.round(progress)));
}

export function calcObjectiveProgress(obj: Pick<Objective, "keyResults">): number {
	if (obj.keyResults.length === 0) return 0;
	const totalWeight = obj.keyResults.reduce(
		(sum, kr) => sum + (Number.isFinite(kr.weightPercent) ? kr.weightPercent : 0),
		0,
	);
	if (totalWeight <= 0) {
		const total = obj.keyResults.reduce((sum, kr) => sum + calcKRProgress(kr), 0);
		return Math.round(total / obj.keyResults.length);
	}
	const weighted = obj.keyResults.reduce((sum, kr) => {
		const w = Number.isFinite(kr.weightPercent) ? kr.weightPercent : 0;
		return sum + (calcKRProgress(kr) * w) / totalWeight;
	}, 0);
	return Math.round(weighted);
}

export function calcStatus(progress: number): OKRStatus {
	if (progress >= 100) return "completed";
	if (progress >= 70) return "on_track";
	if (progress >= 40) return "at_risk";
	return "behind";
}

/** Gán progress từng KR + objective + status; giữ nguyên checkIns */
export function recalcObjective(obj: Objective, updatedAt?: string): Objective {
	const keyResults = obj.keyResults.map((kr) => ({
		...kr,
		progress: calcKRProgress(kr),
	}));
	const progress = calcObjectiveProgress({ ...obj, keyResults });
	const status = calcStatus(progress);
	return {
		...obj,
		keyResults,
		progress,
		status,
		updatedAt: updatedAt ?? new Date().toISOString(),
	};
}

export function rebuildChildIds(objectives: Objective[]): Objective[] {
	const childMap = new Map<string, string[]>();
	for (const o of objectives) {
		childMap.set(o.id, []);
	}
	for (const o of objectives) {
		if (o.parentId) {
			const list = childMap.get(o.parentId);
			if (list) list.push(o.id);
		}
	}
	return objectives.map((o) => ({
		...o,
		childIds: childMap.get(o.id) ?? [],
	}));
}

export function recalcAllObjectives(objectives: Objective[]): Objective[] {
	const withChildren = rebuildChildIds(objectives);
	return withChildren.map((o) => recalcObjective(o));
}
