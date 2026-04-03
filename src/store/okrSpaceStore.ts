import {
	MOCK_DEPARTMENTS,
	MOCK_OBJECTIVES,
	MOCK_OKR_SPACE_PERIODS,
	MOCK_USERS,
} from "@admin-dashboard/data/okr-space-mock";
import { recalcAllObjectives, recalcObjective } from "@admin-dashboard/lib/okr-space-calculations";
import type {
	CheckIn,
	Department,
	KeyResult,
	Objective,
	ObjectiveVisibility,
	OKRPeriod,
	ShareTarget,
	User,
} from "#admin-dashboard/okr-space";
import { create } from "zustand";
import { persist } from "zustand/middleware";

function getUserDeptId(users: User[], userId: string): string | null {
	return users.find((u) => u.id === userId)?.departmentId ?? null;
}

function objectiveDeptId(obj: Objective, users: User[]): string | null {
	if (obj.ownerType === "department") return obj.ownerId;
	return getUserDeptId(users, obj.ownerId);
}

function hasShare(obj: Objective, target: ShareTarget): boolean {
	return obj.sharedWith.some((s) => s.type === target.type && s.id === target.id);
}

function newId(prefix: string): string {
	if (typeof crypto !== "undefined" && crypto.randomUUID) {
		return `${prefix}-${crypto.randomUUID()}`;
	}
	return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export interface OKRSpaceStore {
	objectives: Objective[];
	users: User[];
	departments: Department[];
	periods: OKRPeriod[];
	currentPeriod: string;
	currentUserId: string;

	setCurrentPeriod: (periodId: string) => void;
	setCurrentUserId: (userId: string) => void;

	addObjective: (obj: Omit<Objective, "id" | "createdAt" | "updatedAt" | "childIds">) => void;
	updateObjective: (id: string, updates: Partial<Objective>) => void;
	deleteObjective: (id: string) => void;

	addKeyResult: (
		objectiveId: string,
		kr: Omit<KeyResult, "id" | "objectiveId" | "checkIns" | "progress">,
	) => void;
	updateKeyResult: (
		objectiveId: string,
		krId: string,
		updates: Partial<KeyResult>,
	) => void;
	deleteKeyResult: (objectiveId: string, krId: string) => void;

	addCheckIn: (
		objectiveId: string,
		krId: string,
		payload: Omit<CheckIn, "id" | "createdAt" | "krId">,
	) => void;

	canViewObjective: (objective: Objective, viewerUserId?: string) => boolean;
	getVisibleObjectives: (opts?: { viewerUserId?: string; periodId?: string }) => Objective[];
	setObjectiveVisibility: (objectiveId: string, visibility: ObjectiveVisibility) => void;
	shareObjective: (objectiveId: string, target: ShareTarget) => void;
	unshareObjective: (objectiveId: string, target: ShareTarget) => void;
	linkRelatedObjective: (objectiveId: string, relatedId: string) => void;
	unlinkRelatedObjective: (objectiveId: string, relatedId: string) => void;

	getObjectivesByLevel: (level: Objective["level"]) => Objective[];
	getObjectivesByOwner: (ownerId: string) => Objective[];
	getChildObjectives: (parentId: string) => Objective[];
	getDepartmentProgress: (deptId: string) => number;
}

export const useOKRSpaceStore = create<OKRSpaceStore>()(
	persist(
		(set, get) => ({
			objectives: MOCK_OBJECTIVES,
			users: MOCK_USERS,
			departments: MOCK_DEPARTMENTS,
			periods: MOCK_OKR_SPACE_PERIODS,
			currentPeriod: "Q4-2025",
			currentUserId: "u1",

			setCurrentPeriod: (periodId) => set({ currentPeriod: periodId }),
			setCurrentUserId: (userId) => set({ currentUserId: userId }),

			addObjective: (payload) => {
				const now = new Date().toISOString();
				const id = newId("obj");
				const keyResults = (payload.keyResults ?? []).map((kr) => ({
					...kr,
					id: "id" in kr && kr.id ? kr.id : newId("kr"),
					objectiveId: id,
					progress: "progress" in kr && typeof kr.progress === "number" ? kr.progress : 0,
					checkIns: "checkIns" in kr && Array.isArray(kr.checkIns) ? kr.checkIns : [],
				}));
				const next: Objective = {
					...payload,
					id,
					keyResults,
					childIds: [],
					createdAt: now,
					updatedAt: now,
				};
				set((s) => {
					const list = [...s.objectives, recalcObjective(next)];
					return { objectives: recalcAllObjectives(list) };
				});
			},

			updateObjective: (id, updates) => {
				set((s) => {
					const list = s.objectives.map((o) =>
						o.id === id ? recalcObjective({ ...o, ...updates, id: o.id }) : o,
					);
					return { objectives: recalcAllObjectives(list) };
				});
			},

			deleteObjective: (id) => {
				set((s) => {
					const list = s.objectives
						.filter((o) => o.id !== id)
						.map((o) =>
							o.parentId === id ? { ...o, parentId: null } : o,
						);
					return { objectives: recalcAllObjectives(list) };
				});
			},

			addKeyResult: (objectiveId, kr) => {
				set((s) => {
					const list = s.objectives.map((o) => {
						if (o.id !== objectiveId) return o;
						const row: KeyResult = {
							...kr,
							id: newId("kr"),
							objectiveId,
							progress: 0,
							checkIns: [],
						};
						return recalcObjective({
							...o,
							keyResults: [...o.keyResults, row],
						});
					});
					return { objectives: recalcAllObjectives(list) };
				});
			},

			updateKeyResult: (objectiveId, krId, updates) => {
				set((s) => {
					const list = s.objectives.map((o) => {
						if (o.id !== objectiveId) return o;
						const keyResults = o.keyResults.map((k) =>
							k.id === krId ? { ...k, ...updates, id: k.id } : k,
						);
						return recalcObjective({ ...o, keyResults });
					});
					return { objectives: recalcAllObjectives(list) };
				});
			},

			deleteKeyResult: (objectiveId, krId) => {
				set((s) => {
					const list = s.objectives.map((o) => {
						if (o.id !== objectiveId) return o;
						return recalcObjective({
							...o,
							keyResults: o.keyResults.filter((k) => k.id !== krId),
						});
					});
					return { objectives: recalcAllObjectives(list) };
				});
			},

			addCheckIn: (objectiveId, krId, payload) => {
				const createdAt = new Date().toISOString();
				const row: CheckIn = {
					...payload,
					id: newId("ci"),
					krId,
					createdAt,
				};
				set((s) => {
					const list = s.objectives.map((o) => {
						if (o.id !== objectiveId) return o;
						const keyResults = o.keyResults.map((k) => {
							if (k.id !== krId) return k;
							const merged: KeyResult = {
								...k,
								currentValue: row.newValue,
								checkIns: [...k.checkIns, row],
							};
							return merged;
						});
						return recalcObjective({ ...o, keyResults });
					});
					return { objectives: recalcAllObjectives(list) };
				});
			},

			canViewObjective: (objective, viewerUserId) => {
				const { users, objectives } = get();
				const viewerId = viewerUserId ?? get().currentUserId;
				const viewer = users.find((u) => u.id === viewerId);
				if (!viewer) return false;
				if (viewer.role === "admin") return true;

				// Always visible: company-level within same period context handled by caller if needed.
				if (objective.level === "company") return true;

				// Owner can view.
				if (objective.ownerType === "user" && objective.ownerId === viewer.id) return true;
				if (objective.ownerType === "department" && objective.ownerId === viewer.departmentId) return true;

				// Explicit share
				if (objective.visibility === "public") return true;
				if (objective.visibility === "company") return true;
				if (objective.visibility === "department") {
					const dept = objectiveDeptId(objective, users);
					if (dept && dept === viewer.departmentId) return true;
				}
				if (hasShare(objective, { type: "user", id: viewer.id })) return true;
				if (hasShare(objective, { type: "department", id: viewer.departmentId })) return true;

				// Manager: see all objectives in own department (including members)
				if (viewer.role === "manager") {
					const dept = objectiveDeptId(objective, users);
					if (dept && dept === viewer.departmentId) return true;
				}

				return false;
			},

			getVisibleObjectives: (opts) => {
				const periodId = opts?.periodId ?? get().currentPeriod;
				const viewerUserId = opts?.viewerUserId ?? get().currentUserId;
				const list = get().objectives.filter((o) => o.period === periodId);
				return list.filter((o) => get().canViewObjective(o, viewerUserId));
			},

			setObjectiveVisibility: (objectiveId, visibility) => {
				get().updateObjective(objectiveId, { visibility });
			},

			shareObjective: (objectiveId, target) => {
				set((s) => {
					const list = s.objectives.map((o) => {
						if (o.id !== objectiveId) return o;
						if (hasShare(o, target)) return o;
						return recalcObjective({ ...o, sharedWith: [...o.sharedWith, target] });
					});
					return { objectives: recalcAllObjectives(list) };
				});
			},

			unshareObjective: (objectiveId, target) => {
				set((s) => {
					const list = s.objectives.map((o) => {
						if (o.id !== objectiveId) return o;
						const sharedWith = o.sharedWith.filter((x) => !(x.type === target.type && x.id === target.id));
						return recalcObjective({ ...o, sharedWith });
					});
					return { objectives: recalcAllObjectives(list) };
				});
			},

			linkRelatedObjective: (objectiveId, relatedId) => {
				set((s) => {
					const list = s.objectives.map((o) => {
						if (o.id !== objectiveId) return o;
						if (o.relatedObjectiveIds.includes(relatedId)) return o;
						return recalcObjective({ ...o, relatedObjectiveIds: [...o.relatedObjectiveIds, relatedId] });
					});
					return { objectives: recalcAllObjectives(list) };
				});
			},

			unlinkRelatedObjective: (objectiveId, relatedId) => {
				set((s) => {
					const list = s.objectives.map((o) => {
						if (o.id !== objectiveId) return o;
						return recalcObjective({ ...o, relatedObjectiveIds: o.relatedObjectiveIds.filter((x) => x !== relatedId) });
					});
					return { objectives: recalcAllObjectives(list) };
				});
			},

			getObjectivesByLevel: (level) => get().objectives.filter((o) => o.level === level),

			getObjectivesByOwner: (ownerId) =>
				get().objectives.filter((o) => o.ownerId === ownerId),

			getChildObjectives: (parentId) =>
				get().objectives.filter((o) => o.parentId === parentId),

			getDepartmentProgress: (deptId) => {
				const obj = get().objectives.find(
					(o) => o.level === "department" && o.ownerId === deptId,
				);
				return obj?.progress ?? 0;
			},
		}),
		{
			name: "okr-space-storage",
			partialize: (s) => ({
				objectives: s.objectives,
				users: s.users,
				departments: s.departments,
				periods: s.periods,
				currentPeriod: s.currentPeriod,
				currentUserId: s.currentUserId,
			}),
		},
	),
);
