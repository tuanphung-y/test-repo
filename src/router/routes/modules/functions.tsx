import { Iconify } from "@admin-dashboard/components/icon";
import { CircleLoading } from "@admin-dashboard/components/loading";
import { lazy, Suspense } from "react";
import { Navigate, Outlet } from "react-router";
import type { AppRouteObject } from "#admin-dashboard/router";

const ClipboardPage = lazy(
	() => import("@admin-dashboard/pages/functions/clipboard"),
);

const functions: AppRouteObject = {
	order: 4,
	path: "functions",
	element: (
		<Suspense fallback={<CircleLoading />}>
			<Outlet />
		</Suspense>
	),
	meta: {
		label: "sys.menu.functions",
		icon: (
			<Iconify
				icon="solar:plain-2-bold-duotone"
				className="ant-menu-item-icon"
				size="24"
			/>
		),
		key: "/functions",
	},
	children: [
		{
			index: true,
			element: <Navigate to="clipboard" replace />,
		},
		{
			path: "clipboard",
			element: <ClipboardPage />,
			meta: { label: "sys.menu.clipboard", key: "/functions/clipboard" },
		},
	],
};

export default functions;
