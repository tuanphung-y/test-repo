import { up, useMediaQuery } from "@admin-dashboard/hooks";
import { useSettings } from "@admin-dashboard/store/settingStore";
import { ThemeLayout } from "#admin-dashboard/enum";
import NavHorizontal from "./nav-horizontal";
import NavVertical from "./nav-vertical";

export default function Nav() {
	const { themeLayout } = useSettings();
	const isPc = useMediaQuery(up("md"));

	if (themeLayout === ThemeLayout.Horizontal) return <NavHorizontal />;

	if (isPc) return <NavVertical />;
	return null;
}
