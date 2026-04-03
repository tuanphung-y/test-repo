import { CircleLoading } from "@admin-dashboard/components/loading";
import { down, useMediaQuery } from "@admin-dashboard/hooks";
import { useSettings } from "@admin-dashboard/store/settingStore";
import { cn } from "@admin-dashboard/utils";
import { Layout } from "antd";
import { type CSSProperties, Suspense, useMemo } from "react";
import { ThemeLayout } from "#admin-dashboard/enum";
import { NAV_COLLAPSED_WIDTH, NAV_WIDTH } from "./config";
import Header from "./header";
import Main from "./main";
import Nav from "./nav";

function DashboardLayout() {
	const { themeLayout } = useSettings();

	const mobileOrTablet = useMediaQuery(down("md"));

	const layoutClassName = useMemo(() => {
		return cn(
			"flex h-screen overflow-hidden",
			themeLayout === ThemeLayout.Horizontal ? "flex-col" : "flex-row",
		);
	}, [themeLayout]);

	const secondLayoutStyle: CSSProperties = {
		display: "flex",
		flexDirection: "column",
		transition: "all 200ms cubic-bezier(0.4, 0, 0.2, 1) 0ms",
		paddingLeft: mobileOrTablet
			? 0
			: themeLayout === ThemeLayout.Horizontal
				? 0
				: themeLayout === ThemeLayout.Mini
					? NAV_COLLAPSED_WIDTH
					: NAV_WIDTH,
	};

	return (
		<Layout className={layoutClassName}>
			<Suspense fallback={<CircleLoading />}>
				<Layout style={secondLayoutStyle}>
					<Header />
					<Nav />
					<Main />
				</Layout>
			</Suspense>
		</Layout>
	);
}
export default DashboardLayout;
