import type { InsertRole } from "@be-autoload/models/role";
import type { Treaty } from "@elysiajs/eden";
import { useMutation, useQuery } from "@tanstack/react-query";
import { treatyClient } from "./apiClient";

export type RoleList = Treaty.Data<typeof treatyClient.api.roles.get>;

export const useRolesQuery = () => {
	return useQuery<RoleList, unknown>({
		queryKey: ["roles"],
		queryFn: async () => treatyClient.api.roles.get().convertTreatyResult(),
	});
};

export const useRoleMutation = () => {
	return useMutation({
		mutationFn: async (role: InsertRole) => {
			if (role.id) {
				//update
				// console.log(role.id);
				return treatyClient.api.role.put(role);
			} else {
				//create
				return treatyClient.api.role.post(role);
			}
		},
	});
};

export const useApiList = () => {
	return useQuery({
		queryKey: ["api-list"],
		queryFn: () => treatyClient.__apis__.get().convertTreatyResult(),
	});
};
