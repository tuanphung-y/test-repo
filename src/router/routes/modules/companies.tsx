import { lazy, Suspense } from "react";
import { Navigate, Outlet } from "react-router";
import { SvgIcon } from "@admin-dashboard/components/icon";
import { CircleLoading } from "@admin-dashboard/components/loading";
import type { AppRouteObject } from "#admin-dashboard/router";

const CompaniesList = lazy(() => import("@admin-dashboard/pages/management/system/companies"));
const CompanyDetailPage = lazy(() => import("@admin-dashboard/pages/management/system/companies/company-detail"));

const companies: AppRouteObject = {
  order: 3,
  path: "companies",
  element: (
    <Suspense fallback={<CircleLoading />}>
      <Outlet />
    </Suspense>
  ),
  meta: {
    label: "Companies",
    key: "/companies",
    icon: <SvgIcon icon="ic-building" className="ant-menu-item-icon" size="24" />,
  },
  children: [
    { index: true, element: <Navigate to="list" replace /> },
    {
      path: "list",
      element: <CompaniesList />,
      meta: { label: "Company List", key: "/companies/list" },
    },
    {
      path: ":id",
      element: <CompanyDetailPage />,
      meta: { label: "Company Detail", key: "/companies/:id", hideMenu: true },
    },
  ],
};

export default companies;