/**
 * Mock service OKR — thay bằng gọi API (axios/fetch) khi backend sẵn sàng.
 */
import {
	ALL_MOCK_OBJECTIVES,
	MOCK_ACTIONS,
	MOCK_AUDIT_LOGS,
	MOCK_CHECKINS,
	MOCK_COMMENTS,
	MOCK_CYCLES,
	MOCK_FEEDBACK,
	MOCK_ORG,
	MOCK_RECOGNITION,
	MOCK_RELATIONS,
	MOCK_USERS,
} from "./mock-data";
import type {
	ActionItem,
	AuditLogEntry,
	CheckIn,
	Cycle,
	FeedbackItem,
	KeyResult,
	Objective,
	OkrComment,
	OkrUserRef,
	OrgUnit,
	RecognitionItem,
} from "#admin-dashboard/okr";

const delay = (ms = 280) => new Promise((r) => setTimeout(r, ms));

let objectivesStore: Objective[] = [...ALL_MOCK_OBJECTIVES];
let auditStore: AuditLogEntry[] = [...MOCK_AUDIT_LOGS];
let checkInsStore: CheckIn[] = [...MOCK_CHECKINS];

export type CycleEvaluationRow = {
	id: string;
	objectiveId: string;
	/** Gắn với chu kỳ mục tiêu — lọc theo workspace */
	cycleId: string;
	score: number;
	note: string;
	evaluatorName: string;
	at: string;
};

export type CycleEvaluationListFilter = {
	cycleId?: string;
};

let evaluationsStore: CycleEvaluationRow[] = [
	{
		id: "ev-seed-1",
		objectiveId: "obj-company-1",
		cycleId: "cy-q1-2026",
		score: 4,
		note: "Định hướng tốt, cần theo sát Q2.",
		evaluatorName: "Ban điều hành",
		at: "2026-03-15T10:00:00Z",
	},
];

export interface ListObjectivesFilter {
	cycleId?: string;
	orgUnitId?: string;
	ownerId?: string;
	status?: Objective["status"];
	health?: Objective["health"];
	query?: string;
	/** Base Goal: lọc OKR vs KPI */
	goalFramework?: "okr" | "kpi";
}

export async function listObjectives(
	filter: ListObjectivesFilter = {},
): Promise<Objective[]> {
	await delay();
	let list = [...objectivesStore];
	if (filter.cycleId && filter.cycleId !== "all") {
		list = list.filter((o) => o.cycleId === filter.cycleId);
	}
	if (filter.orgUnitId && filter.orgUnitId !== "all") {
		list = list.filter((o) => o.orgUnitId === filter.orgUnitId);
	}
	if (filter.ownerId) list = list.filter((o) => o.owner.id === filter.ownerId);
	if (filter.status) list = list.filter((o) => o.status === filter.status);
	if (filter.health) list = list.filter((o) => o.health === filter.health);
	if (filter.query) {
		const q = filter.query.toLowerCase();
		list = list.filter(
			(o) =>
				o.title.toLowerCase().includes(q) ||
				o.objectiveStatement.toLowerCase().includes(q),
		);
	}
	if (filter.goalFramework) {
		list = list.filter(
			(o) => (o.goalFramework ?? "okr") === filter.goalFramework,
		);
	}
	return list;
}

export async function getObjective(id: string): Promise<Objective | undefined> {
	await delay(180);
	return objectivesStore.find((o) => o.id === id);
}

export async function listCycles(): Promise<Cycle[]> {
	await delay(120);
	return [...MOCK_CYCLES];
}

export async function listOrgUnits(): Promise<OrgUnit[]> {
	await delay(120);
	return MOCK_ORG;
}

export async function listUsers(): Promise<OkrUserRef[]> {
	await delay(100);
	return [...MOCK_USERS];
}

export async function listRelations() {
	await delay(100);
	return [...MOCK_RELATIONS];
}

export async function listCheckIns(keyResultId?: string): Promise<CheckIn[]> {
	await delay(150);
	if (!keyResultId) return [...checkInsStore].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
	return checkInsStore
		.filter((c) => c.keyResultId === keyResultId)
		.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Check-in trong phạm vi chu kỳ / OKR-KPI đang chọn (giống Base Goal — theo mục tiêu thuộc chu kỳ) */
export async function listCheckInsForWorkspace(
	filter: ListObjectivesFilter = {},
): Promise<CheckIn[]> {
	await delay(120);
	const objs = await listObjectives(filter);
	const krIds = new Set(
		objs.flatMap((o) => o.keyResults.map((k) => k.id)),
	);
	return [...checkInsStore]
		.filter((c) => krIds.has(c.keyResultId))
		.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listCycleEvaluations(
	filter?: CycleEvaluationListFilter,
): Promise<CycleEvaluationRow[]> {
	await delay(100);
	let list = [...evaluationsStore];
	if (filter?.cycleId) {
		list = list.filter((e) => e.cycleId === filter.cycleId);
	}
	return list.sort((a, b) => b.at.localeCompare(a.at));
}

export async function submitCycleEvaluation(input: {
	objectiveId: string;
	score: number;
	note: string;
	evaluatorName?: string;
	/** Mặc định lấy từ mục tiêu trong store */
	cycleId?: string;
}): Promise<CycleEvaluationRow> {
	await delay(280);
	const obj = objectivesStore.find((o) => o.id === input.objectiveId);
	const cycleId = input.cycleId ?? obj?.cycleId ?? "unknown";
	evaluationsStore = evaluationsStore.filter(
		(e) => !(e.objectiveId === input.objectiveId && e.cycleId === cycleId),
	);
	const row: CycleEvaluationRow = {
		id: `ev-${Date.now()}`,
		objectiveId: input.objectiveId,
		cycleId,
		score: input.score,
		note: input.note,
		evaluatorName: input.evaluatorName ?? "Quản lý",
		at: new Date().toISOString(),
	};
	evaluationsStore = [row, ...evaluationsStore];
	return row;
}

export interface SubmitCheckInInput {
	keyResultId: string;
	periodLabel: string;
	currentValue: number;
	done: string;
	next: string;
	health: CheckIn["health"];
	confidence?: number;
	authorId?: string;
}

/** Ghi check-in nhanh (mock) — cập nhật currentValue trên KR trong store */
export async function submitCheckIn(input: SubmitCheckInInput): Promise<CheckIn> {
	await delay(350);
	const krExists = objectivesStore.some((o) =>
		o.keyResults.some((k) => k.id === input.keyResultId),
	);
	if (!krExists) {
		return Promise.reject(new Error("Không tìm thấy KQ then chốt"));
	}
	const author =
		MOCK_USERS.find((u) => u.id === input.authorId) ?? MOCK_USERS[0];
	let delta = 0;
	let progressPercent = 0;

	objectivesStore = objectivesStore.map((o) => {
		const kr = o.keyResults.find((k) => k.id === input.keyResultId);
		if (!kr) return o;
		const prev = kr.currentValue;
		delta = input.currentValue - prev;
		const denom = Math.abs(kr.targetValue - kr.startValue) || 1;
		progressPercent = Math.min(
			100,
			Math.round(
				(Math.abs(input.currentValue - kr.startValue) / denom) * 100,
			),
		);
		const keyResults = o.keyResults.map((k) =>
			k.id === input.keyResultId
				? { ...k, currentValue: input.currentValue }
				: k,
		);
		const avgKr =
			keyResults.reduce((s, k) => {
				const d = Math.abs(k.targetValue - k.startValue) || 1;
				return (
					s +
					Math.min(
						100,
						Math.round((Math.abs(k.currentValue - k.startValue) / d) * 100),
					)
				);
			}, 0) / Math.max(1, keyResults.length);
		return {
			...o,
			keyResults,
			progressPercent: Math.round(avgKr),
			updatedAt: new Date().toISOString(),
		};
	});

	const row: CheckIn = {
		id: `ci-${Date.now()}`,
		keyResultId: input.keyResultId,
		periodLabel: input.periodLabel,
		currentValue: input.currentValue,
		delta,
		progressPercent,
		health: input.health,
		confidence: input.confidence ?? 50,
		done: input.done,
		next: input.next,
		createdAt: new Date().toISOString(),
		author,
	};
	checkInsStore = [row, ...checkInsStore];
	return row;
}

export async function listActions(objectiveId?: string): Promise<ActionItem[]> {
	await delay(150);
	if (!objectiveId) return [...MOCK_ACTIONS];
	return MOCK_ACTIONS.filter((a) => a.objectiveId === objectiveId);
}

export async function listComments(objectiveId: string): Promise<OkrComment[]> {
	await delay(120);
	return MOCK_COMMENTS.filter((c) => c.objectiveId === objectiveId);
}

export async function listFeedback(): Promise<FeedbackItem[]> {
	await delay(120);
	return [...MOCK_FEEDBACK];
}

export async function listRecognition(): Promise<RecognitionItem[]> {
	await delay(120);
	return [...MOCK_RECOGNITION];
}

export async function listAuditLog(objectiveId?: string): Promise<AuditLogEntry[]> {
	await delay(120);
	if (!objectiveId) return [...auditStore].sort((a, b) => b.at.localeCompare(a.at));
	return auditStore
		.filter((a) => a.objectiveId === objectiveId)
		.sort((a, b) => b.at.localeCompare(a.at));
}

export interface CreateObjectiveInput {
	title: string;
	objectiveStatement: string;
	description?: string;
	howToAchieve?: string;
	type: Objective["type"];
	ambition: Objective["ambition"];
	cycleId: string;
	orgUnitId: string;
	visibility: Objective["visibility"];
	startDate: string;
	endDate: string;
	ownerId: string;
	parentObjectiveId?: string | null;
	keyResults: Pick<
		KeyResult,
		"name" | "type" | "startValue" | "targetValue" | "weightPercent" | "direction"
	>[];
}

export async function createObjective(input: CreateObjectiveInput): Promise<Objective> {
	await delay(400);
	const owner = MOCK_USERS.find((u) => u.id === input.ownerId) ?? MOCK_USERS[0];
	const id = `obj-${Date.now()}`;
	const krs: KeyResult[] = input.keyResults.map((krIn, i) => ({
		id: `${id}-kr-${i}`,
		objectiveId: id,
		name: krIn.name,
		type: krIn.type,
		startValue: krIn.startValue,
		currentValue: krIn.startValue,
		targetValue: krIn.targetValue,
		direction: krIn.direction,
		weightPercent: krIn.weightPercent,
		reportFrequency: "monthly",
		owner,
		status: "in_progress",
		confidence: 50,
	}));
	const totalWeight = krs.reduce((s, k) => s + k.weightPercent, 0);
	if (totalWeight !== 100 && krs.length > 0) {
		console.warn("[okr-mock] Tổng trọng số KR nên = 100%, hiện:", totalWeight);
	}
	const obj: Objective = {
		id,
		title: input.title,
		name: input.title,
		objectiveStatement: input.objectiveStatement,
		description: input.description,
		howToAchieve: input.howToAchieve,
		linkedResources: [],
		parentObjectiveId: input.parentObjectiveId ?? null,
		secondaryLinks: [],
		type: input.type,
		ambition: input.ambition,
		status: "draft",
		lifecyclePhase: "draft",
		startDate: input.startDate,
		endDate: input.endDate,
		cycleId: input.cycleId,
		owner,
		coOwners: [],
		followers: [],
		visibility: input.visibility,
		orgUnitId: input.orgUnitId,
		goalFramework: "okr",
		keyResults: krs,
		progressPercent: 0,
		health: "on_track",
		confidence: 50,
		krCount: krs.length,
		actionCount: 0,
		followerCount: 0,
		version: 1,
		createdAt: new Date().toISOString(),
		updatedAt: new Date().toISOString(),
	};
	objectivesStore = [obj, ...objectivesStore];
	const ownerRef = owner;
	auditStore = [
		{
			id: `aud-${id}-create`,
			objectiveId: id,
			action: "Tạo OKR mới (draft)",
			actor: ownerRef,
			at: obj.createdAt,
		},
		...auditStore,
	];
	return obj;
}

/** Gán parent — mock không kiểm tra loop phức tạp; production cần validate DAG */
export async function linkParent(childId: string, parentId: string | null) {
	await delay(200);
	objectivesStore = objectivesStore.map((o) =>
		o.id === childId ? { ...o, parentObjectiveId: parentId } : o,
	);
}
