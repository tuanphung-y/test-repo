import type { SignInReq } from "@admin-dashboard/api/services/userService";
import { useLogin } from "@admin-dashboard/async-store/user";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { UserInfo, UserToken } from "#admin-dashboard/entity";
import { StorageEnum } from "#admin-dashboard/enum";
import { DEFAULT_USER, PERMISSION_LIST } from "@admin-dashboard/_mock/assets";

const { VITE_APP_HOMEPAGE: HOMEPAGE } = import.meta.env;

type UserStore = {
	userInfo: Partial<UserInfo>;
	userToken: UserToken;
	// Use actions Namespace to store all action
	actions: {
		setUserInfo: (userInfo: UserInfo) => void;
		setUserToken: (token: UserToken) => void;
		clearUserInfoAndToken: () => void;
	};
};

const useUserStore = create<UserStore>()(
	persist(
		(set) => ({
			userInfo: {},
			userToken: {},
			actions: {
				setUserInfo: (userInfo) => {
					set({ userInfo });
				},
				setUserToken: (userToken) => {
					set({ userToken });
				},
				clearUserInfoAndToken() {
					set({ userInfo: {}, userToken: {} });
				},
			},
		}),
		{
			name: "userStore", // name of the item in the storage (must be unique)
			storage: createJSONStorage(() => localStorage), // (optional) by default, 'localStorage' is used
			partialize: (state) => ({
				[StorageEnum.UserInfo]: state.userInfo,
				[StorageEnum.UserToken]: state.userToken,
			}),
		},
	),
);

export const useUserInfo = () => useUserStore((state) => state.userInfo);
export const useUserToken = () => useUserStore((state) => state.userToken);
export const useUserPermission = () =>
	useUserStore((state) => state.userInfo.permissions);
export const useUserActions = () => useUserStore((state) => state.actions);

export const useSignIn = () => {
	const loginMutation = useLogin();
	const navigate = useNavigate();
	const { setUserToken, setUserInfo } = useUserActions();

	const signIn = async (loginData: SignInReq) => {
		const offlineDevLogin = () => {
			const mockUser: UserInfo = {
				...DEFAULT_USER,
				permissions: PERMISSION_LIST,
			};
			setUserToken({
				accessToken: "dev-offline-token",
				refreshToken: "dev-offline-token",
			});
			setUserInfo(mockUser);
			navigate(HOMEPAGE, { replace: true });
		};

		try {
			const raw = await loginMutation.mutateAsync(loginData);
			const data = raw as { token?: string };
			const token = data?.token;
			if (!token) {
				toast.error("Phản hồi đăng nhập không có token.", { position: "top-center" });
				return;
			}

			const mockUser: UserInfo = {
				...DEFAULT_USER,
				permissions: PERMISSION_LIST,
			};

			setUserToken({ accessToken: token, refreshToken: token });
			setUserInfo(mockUser);
			navigate(HOMEPAGE, { replace: true });
		} catch (err: unknown) {
			const msg =
				err instanceof Error
					? err.message
					: typeof err === "string"
						? err
						: "Đăng nhập thất bại";
			const looksNetwork =
				/fetch|network|Load failed|Failed to fetch|ECONNREFUSED|NetworkError/i.test(
					msg,
				);

			if (import.meta.env.DEV && looksNetwork) {
				toast.warning(
					"Không kết nối được API (thường là chưa chạy backend :3000). Đang dùng phiên đăng nhập demo chỉ trên môi trường dev.",
					{ position: "top-center", duration: 6000 },
				);
				offlineDevLogin();
				return;
			}

			toast.error(msg, { position: "top-center" });
		}
	};

	return signIn;
};

export default useUserStore;
