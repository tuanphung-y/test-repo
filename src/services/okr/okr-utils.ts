import type { Objective, OkrUserRef, OrgUnit } from "#admin-dashboard/okr";

/** id → tên đơn vị (cây phẳng) */
export function flattenOrgNameMap(units: OrgUnit[]): Map<string, string> {
	const m = new Map<string, string>();
	const walk = (u: OrgUnit) => {
		m.set(u.id, u.name);
		u.children?.forEach(walk);
	};
	units.forEach(walk);
	return m;
}

export type MemberRollupRow = {
	user: OkrUserRef;
	okrOwned: number;
	krOwned: number;
	orgUnitId: string;
	orgName: string;
};

export function buildMemberRollup(
	objectives: Objective[],
	users: OkrUserRef[],
	orgNameMap: Map<string, string>,
): MemberRollupRow[] {
	return users
		.map((user) => {
			const owned = objectives.filter((o) => o.owner.id === user.id);
			const okrOwned = owned.length;
			const krOwned = objectives.reduce(
				(n, o) => n + o.keyResults.filter((k) => k.owner.id === user.id).length,
				0,
			);
			const orgUnitId = owned[0]?.orgUnitId ?? "__none";
			const orgName = orgNameMap.get(orgUnitId) ?? "Khác / chưa gán";
			return { user, okrOwned, krOwned, orgUnitId, orgName };
		})
		.filter((r) => r.okrOwned + r.krOwned > 0)
		.sort((a, b) => {
			const byOrg = a.orgName.localeCompare(b.orgName, "vi");
			if (byOrg !== 0) return byOrg;
			return b.okrOwned + b.krOwned - (a.okrOwned + a.krOwned);
		});
}

export type ScorecardRow = {
	orgUnitId: string;
	orgName: string;
	okrCount: number;
	avgProgress: number;
	onTrack: number;
	atRisk: number;
	offTrack: number;
};

export function buildScorecardRows(
	objectives: Objective[],
	orgNameMap: Map<string, string>,
): ScorecardRow[] {
	const map = new Map<
		string,
		{ sum: number; n: number; on: number; risk: number; off: number }
	>();
	for (const o of objectives) {
		const cur = map.get(o.orgUnitId) ?? {
			sum: 0,
			n: 0,
			on: 0,
			risk: 0,
			off: 0,
		};
		cur.sum += o.progressPercent;
		cur.n += 1;
		if (o.health === "on_track" || o.health === "completed") cur.on += 1;
		else if (o.health === "at_risk") cur.risk += 1;
		else if (o.health === "off_track") cur.off += 1;
		map.set(o.orgUnitId, cur);
	}
	return [...map.entries()]
		.map(([orgUnitId, v]) => ({
			orgUnitId,
			orgName: orgNameMap.get(orgUnitId) ?? orgUnitId,
			okrCount: v.n,
			avgProgress: v.n ? Math.round(v.sum / v.n) : 0,
			onTrack: v.on,
			atRisk: v.risk,
			offTrack: v.off,
		}))
		.sort((a, b) => b.avgProgress - a.avgProgress);
}
