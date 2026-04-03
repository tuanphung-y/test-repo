import useUserStore from "@admin-dashboard/store/userStore";
import { faker } from "@faker-js/faker";
import { BasicStatus, MenuType } from "#admin-dashboard/enum";
/**
 * Organization data mock
 */
export const ORG_LIST = [
	{
		id: "1",
		name: "East China Branch",
		status: "enable",
		desc: faker.lorem.words(),
		order: 1,
		children: [
			{
				id: "1-1",
				name: "R&D Department",
				status: "disable",
				desc: "",
				order: 1,
			},
			{
				id: "1-2",
				name: "Marketing Department",
				status: "enable",
				desc: "",
				order: 2,
			},
			{
				id: "1-3",
				name: "Finance Department",
				status: "enable",
				desc: "",
				order: 3,
			},
		],
	},
	{
		id: "2",
		name: "South China Branch",
		status: "enable",
		desc: faker.lorem.words(),
		order: 2,
		children: [
			{
				id: "2-1",
				name: "R&D Department",
				status: "disable",
				desc: "",
				order: 1,
			},
			{
				id: "2-2",
				name: "Marketing Department",
				status: "enable",
				desc: "",
				order: 2,
			},
			{
				id: "2-3",
				name: "Finance Department",
				status: "enable",
				desc: "",
				order: 3,
			},
		],
	},
];

/**
 * User permission mock
 */
const DASHBOARD_PERMISSION = {
	id: "9100714781927703",
	parentId: "",
	label: "sys.menu.dashboard",
	name: "Dashboard",
	icon: "ic-analysis",
	type: MenuType.CATALOGUE,
	route: "dashboard",
	order: 1,
	children: [
		{
			id: "8426999229400979",
			parentId: "9100714781927703",
			label: "sys.menu.workbench",
			name: "Workbench",
			type: MenuType.MENU,
			route: "workbench",
			component: "/dashboard/workbench/index.tsx",
		},
		{
			id: "9710971640510357",
			parentId: "9100714781927703",
			label: "sys.menu.analysis",
			name: "Analysis",
			type: MenuType.MENU,
			route: "analysis",
			component: "/dashboard/analysis/index.tsx",
		},
	],
};
const MANAGEMENT_PERMISSION = {
	id: "0901673425580518",
	parentId: "",
	label: "sys.menu.management",
	name: "Management",
	icon: "ic-management",
	type: MenuType.CATALOGUE,
	route: "management",
	order: 2,
	children: [
		{
			id: "2781684678535711",
			parentId: "0901673425580518",
			label: "sys.menu.user.index",
			name: "User",
			type: MenuType.CATALOGUE,
			route: "user",
			children: [
				{
					id: "4754063958766648",
					parentId: "2781684678535711",
					label: "sys.menu.user.profile",
					name: "Profile",
					type: MenuType.MENU,
					route: "profile",
					component: "/management/user/profile/index.tsx",
				},
				{
					id: "2516598794787938",
					parentId: "2781684678535711",
					label: "sys.menu.user.account",
					name: "Account",
					type: MenuType.MENU,
					route: "account",
					component: "/management/user/account/index.tsx",
				},
			],
		},
		{
			id: "0249937641030250",
			parentId: "0901673425580518",
			label: "sys.menu.system.index",
			name: "System",
			type: MenuType.CATALOGUE,
			route: "system",
			children: [
				{
					id: "1985890042972842",
					parentId: "0249937641030250",
					label: "sys.menu.system.organization",
					name: "Organization",
					type: MenuType.MENU,
					route: "organization",
					component: "/management/system/organization/index.tsx",
				},
				{
					id: "4359580910369984",
					parentId: "0249937641030250",
					label: "sys.menu.system.menu.label",
					name: "Menu",
					type: MenuType.MENU,
					route: "menu",
					component: "/management/system/menu/index.tsx",
				},
				{
					id: "5544332211009988",
					parentId: "0249937641030250",
					label: "sys.menu.system.companies",
					name: "Companies",
					type: MenuType.MENU,
					route: "companies",
					component: "/management/system/companies/index.tsx",
				},
				{
					id: "1689241785490759",
					parentId: "0249937641030250",
					label: "sys.menu.system.role",
					name: "Role",
					type: MenuType.MENU,
					route: "role",
					component: "/management/system/role/index.tsx",
				},
				{
					id: "0157880245365433",
					parentId: "0249937641030250",
					label: "sys.menu.system.user",
					name: "User",
					type: MenuType.MENU,
					route: "user",
					component: "/management/system/user/index.tsx",
				},
				{
					id: "0157880245365434",
					parentId: "0249937641030250",
					label: "sys.menu.system.user_detail",
					name: "User Detail",
					type: MenuType.MENU,
					route: "user/:id",
					component: "/management/system/user/detail.tsx",
					hide: true,
				},
			],
		},
	],
};
const OKR_PERMISSION = {
	id: "9400000000000001",
	parentId: "",
	label: "sys.menu.okrRoot",
	name: "Base Goal",
	icon: "solar:target-bold-duotone",
	type: MenuType.CATALOGUE,
	route: "okr",
	order: 7,
	children: [
		{
			id: "9400000000000002",
			parentId: "9400000000000001",
			label: "sys.menu.okr.overview",
			name: "Tổng quan",
			type: MenuType.MENU,
			route: "overview",
			component: "/okr/overview/index.tsx",
		},
		{
			id: "9400000000000003",
			parentId: "9400000000000001",
			label: "sys.menu.okr.tree",
			name: "Cây mục tiêu",
			type: MenuType.MENU,
			route: "tree",
			component: "/okr/tree/index.tsx",
		},
		{
			id: "9400000000000016",
			parentId: "9400000000000001",
			label: "sys.menu.okr.departments",
			name: "Phòng ban",
			type: MenuType.MENU,
			route: "departments",
			component: "/okr/departments/index.tsx",
		},
		{
			id: "9400000000000005",
			parentId: "9400000000000001",
			label: "sys.menu.okr.members",
			name: "Thành viên",
			type: MenuType.MENU,
			route: "members",
			component: "/okr/members/index.tsx",
		},
		{
			id: "9400000000000017",
			parentId: "9400000000000001",
			label: "sys.menu.okr.analytics",
			name: "Phân tích",
			type: MenuType.MENU,
			route: "analytics",
			component: "/okr/analytics/index.tsx",
		},
		{
			id: "9400000000000006",
			parentId: "9400000000000001",
			label: "sys.menu.okr.scorecard",
			name: "Bảng điểm",
			type: MenuType.MENU,
			route: "scorecard",
			component: "/okr/scorecard/index.tsx",
		},
		{
			id: "9400000000000007",
			parentId: "9400000000000001",
			label: "sys.menu.okr.keyResults",
			name: "Kết quả then chốt",
			type: MenuType.MENU,
			route: "key-results",
			component: "/okr/key-results/index.tsx",
		},
		{
			id: "9400000000000008",
			parentId: "9400000000000001",
			label: "sys.menu.okr.checkIns",
			name: "Check-in",
			type: MenuType.MENU,
			route: "check-ins",
			component: "/okr/check-ins/index.tsx",
		},
		{
			id: "9400000000000014",
			parentId: "9400000000000001",
			label: "sys.menu.okr.evaluation",
			name: "Đánh giá",
			type: MenuType.MENU,
			route: "evaluation",
			component: "/okr/evaluation/index.tsx",
		},
		{
			id: "9400000000000012",
			parentId: "9400000000000001",
			label: "sys.menu.okr.ranking",
			name: "Xếp hạng",
			type: MenuType.MENU,
			route: "ranking",
			component: "/okr/ranking/index.tsx",
		},
		{
			id: "9400000000000015",
			parentId: "9400000000000001",
			label: "sys.menu.okr.reports",
			name: "Báo cáo",
			type: MenuType.MENU,
			route: "reports",
			component: "/okr/reports/index.tsx",
		},
		{
			id: "9400000000000004",
			parentId: "9400000000000001",
			label: "sys.menu.okr.create",
			name: "Tạo mục tiêu",
			type: MenuType.MENU,
			route: "create",
			component: "/okr/create/index.tsx",
			hide: true,
		},
		{
			id: "9400000000000013",
			parentId: "9400000000000001",
			label: "sys.menu.okr.objectiveDetail",
			name: "Chi tiết mục tiêu",
			type: MenuType.MENU,
			route: "objective/:id",
			component: "/okr/objective-detail/index.tsx",
			hide: true,
			hideTab: true,
		},
	],
};

export const PERMISSION_LIST = [
	DASHBOARD_PERMISSION,
	MANAGEMENT_PERMISSION,
	OKR_PERMISSION,
];

export const MENU_LIST = [
	DASHBOARD_PERMISSION,
	MANAGEMENT_PERMISSION,
	OKR_PERMISSION,
];

/**
 * User role mock
 */
const ADMIN_ROLE = {
	id: "4281707933534332",
	name: "Admin",
	label: "admin",
	status: BasicStatus.ENABLE,
	order: 1,
	desc: "Super Admin",
	permission: PERMISSION_LIST,
};
const TEST_ROLE = {
	id: "9931665660771476",
	name: "Test",
	label: "test",
	status: BasicStatus.ENABLE,
	order: 2,
	desc: "test",
	permission: [DASHBOARD_PERMISSION, MANAGEMENT_PERMISSION, OKR_PERMISSION],
};

export const ROLE_LIST = [ADMIN_ROLE, TEST_ROLE];

/**
 * User data mock
 */
export const DEFAULT_USER = {
	id: "b34719e1-ce46-457e-9575-99505ecee828",
	username: "admin@gmail.com",
	email: faker.internet.email(),
	avatar: faker.image.avatarGitHub(),
	createdAt: faker.date.anytime(),
	updatedAt: faker.date.recent(),
	password: "admin@123",
	role: ADMIN_ROLE,
	permissions: ADMIN_ROLE.permission,
};
export const TEST_USER = {
	id: "efaa20ea-4dc5-47ee-a200-8a899be29494",
	username: "test",
	password: "demo1234",
	email: faker.internet.email(),
	avatar: faker.image.avatarGitHub(),
	createdAt: faker.date.anytime(),
	updatedAt: faker.date.recent(),
	role: TEST_ROLE,
	permissions: TEST_ROLE.permission,
};
export const USER_LIST = [DEFAULT_USER, TEST_USER];

// * Hot update, updating user permissions, only effective in the development environment
if (import.meta.hot) {
	import.meta.hot.accept((newModule) => {
		if (!newModule) return;

		const { DEFAULT_USER, TEST_USER, PERMISSION_LIST } = newModule;

		const {
			userInfo,
			actions: { setUserInfo },
		} = useUserStore.getState();

		if (!userInfo?.username) return;

		const newUserInfo =
			userInfo.username === DEFAULT_USER.username ? DEFAULT_USER : TEST_USER;

		setUserInfo(newUserInfo);

		console.log("[HMR] User permissions updated:", {
			username: newUserInfo.username,
			permissions: newUserInfo.permissions,
		});
	});
}
