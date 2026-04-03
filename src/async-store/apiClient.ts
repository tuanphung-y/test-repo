// import type { App } from "@be-autoload";

import useStore from "@admin-dashboard/store/userStore";
import type { Routes } from "@be-autoload/routes-types";
import { treaty } from "@elysiajs/eden";

/**
 * Eden Treaty lấy path đầy đủ từ schema (vd: `/api/system/login`) rồi nối vào base.
 * Base phải là **origin** (không được kết thúc bằng `/api`), nếu không URL thành
 * `/api/api/system/login` → Elysia 404 với body `NOT_FOUND`.
 */
function treatyBaseUrl(): string {
	const raw = (import.meta.env.VITE_APP_BASE_API ?? "").trim().replace(/\/$/, "");

	const dropTrailingApi = (absolute: string) => {
		const u = absolute.replace(/\/$/, "");
		return u.endsWith("/api") ? u.slice(0, -4) : u;
	};

	if (raw.startsWith("http://") || raw.startsWith("https://")) {
		return dropTrailingApi(raw);
	}

	if (typeof window !== "undefined") {
		return window.location.origin;
	}

	return "http://localhost:3000";
}

export const treatyClient = treaty<Routes>(treatyBaseUrl(), {
	onRequest(_path, options) {
		const userToken = useStore.getState().userToken;
		if (!userToken.accessToken) return;
		const headers = new Headers(options.headers as HeadersInit | undefined);
		headers.set("authorization", `Bearer ${userToken.accessToken}`);
		return { ...options, headers };
	},
});

/** Eden Treaty trả `error` là object `{ value, status }` — không được `new Error(error)` trực tiếp */
function formatTreatyEnvelope(resolvedValue: {
	error?: unknown;
	status?: number;
	response?: Response;
}): string {
	const e = resolvedValue.error;
	if (e == null) return "Yêu cầu thất bại";
	if (typeof e === "string") return e;
	if (typeof e === "object" && e !== null && "value" in e) {
		const v = (e as { value: unknown }).value;
		if (v == null) return "Yêu cầu thất bại";
		if (typeof v === "string") return v;
		try {
			return JSON.stringify(v);
		} catch {
			return String(v);
		}
	}
	const st = resolvedValue.response?.statusText;
	if (st) return st;
	if (resolvedValue.status) return `Lỗi HTTP ${resolvedValue.status}`;
	return "Yêu cầu thất bại";
}

declare global {
	interface Promise<T> {
		/** Trả `data` từ Treaty hoặc throw Error có thông điệp đọc được */
		convertTreatyResult(): Promise<unknown>;
	}
}

Promise.prototype.convertTreatyResult = function (this: Promise<unknown>) {
	return this.then((resolvedValue: unknown) => {
		const rv = resolvedValue as {
			data?: unknown;
			error?: unknown;
			status?: number;
			response?: Response;
		};
		if (rv?.error != null) {
			throw new Error(formatTreatyEnvelope(rv));
		}
		return rv?.data;
	});
};
