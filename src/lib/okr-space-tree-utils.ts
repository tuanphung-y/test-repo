import type { Objective, User } from "#admin-dashboard/okr-space";

function objectiveMatchesDept(
	obj: Objective,
	deptId: string,
	users: User[],
): boolean {
	if (deptId === "all") return true;
	if (obj.level === "company") return true;
	if (obj.ownerType === "department") return obj.ownerId === deptId;
	const u = users.find((x) => x.id === obj.ownerId);
	return u?.departmentId === deptId;
}

function objectiveMatchesStatus(obj: Objective, status: string): boolean {
	if (status === "all") return true;
	return obj.status === status;
}

/** Giữ objective + tổ tiên nếu khớp bộ lọc (để cây không mất nhánh cha). */
export function filterObjectivesForTree(
	objectives: Objective[],
	users: User[],
	opts: { periodId: string; deptId: string; status: string },
): Objective[] {
	const { periodId, deptId, status } = opts;
	const byId = new Map(objectives.map((o) => [o.id, o]));

	const direct = new Set<string>();
	for (const o of objectives) {
		if (o.period !== periodId) continue;
		if (!objectiveMatchesStatus(o, status)) continue;
		if (!objectiveMatchesDept(o, deptId, users)) continue;
		direct.add(o.id);
	}

	const visible = new Set<string>();
	const addAncestors = (id: string) => {
		let cur: string | undefined = id;
		while (cur) {
			if (visible.has(cur)) break;
			visible.add(cur);
			const o = byId.get(cur);
			cur = o?.parentId ?? undefined;
		}
	};
	for (const id of direct) {
		addAncestors(id);
	}

	return objectives.filter((o) => visible.has(o.id));
}

export function rootsOf(list: Objective[]): Objective[] {
	const ids = new Set(list.map((o) => o.id));
	return list.filter((o) => !o.parentId || !ids.has(o.parentId));
}

/** Giữ nhánh phù hợp tìm kiếm (trong tập đã lọc dept/status/period). */
export function filterTreeBySearch(baseList: Objective[], q: string): Objective[] {
	const qtrim = q.trim().toLowerCase();
	if (!qtrim) return baseList;
	const baseIds = new Set(baseList.map((o) => o.id));
	const byId = new Map(baseList.map((o) => [o.id, o]));
	const direct = new Set(
		baseList
			.filter(
				(o) =>
					o.title.toLowerCase().includes(qtrim) ||
					o.description.toLowerCase().includes(qtrim),
			)
			.map((o) => o.id),
	);
	const visible = new Set<string>();
	const addAncestors = (id: string) => {
		let cur: string | undefined = id;
		while (cur && baseIds.has(cur)) {
			if (visible.has(cur)) break;
			visible.add(cur);
			const o = byId.get(cur);
			cur = o?.parentId ?? undefined;
		}
	};
	for (const id of direct) addAncestors(id);
	return baseList.filter((o) => visible.has(o.id));
}
