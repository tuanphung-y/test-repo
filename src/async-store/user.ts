import { useMutation } from "@tanstack/react-query";
import { treatyClient } from "./apiClient";

export interface SignInReq {
	username: string;
	password: string;
}

export const useLogin = () => {
	return useMutation({
		mutationFn: async (loginData: SignInReq) => treatyClient.api.system.login.post(loginData).convertTreatyResult(),
		// treatyClient.api.user.login.post(loginData).convertTreatyResult(),
	});
};
