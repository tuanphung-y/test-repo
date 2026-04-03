import { convertFlatArrayToTree } from "@admin-dashboard/utils/tree";
import type { InsertMenu, Menu as MenuRow } from "@be-autoload/models/menu";
import { useMutation, useQuery } from "@tanstack/react-query";
import { treatyClient } from "./apiClient";
import { menuQueryKeys } from "./query-keys";

/** Một nút cây menu (sau khi convertFlatArrayToTree) */
export type Menu = MenuRow & { children?: Menu[] };
export type MenuTree = Menu[];

export const useMenusQuery = () => {
	return useQuery<MenuTree, unknown>({
		queryKey: menuQueryKeys.list,
		queryFn: async () => {
			const flat = (await treatyClient.api.menus
				.get()
				.convertTreatyResult()) as MenuRow[];
			return convertFlatArrayToTree(flat) as MenuTree;
		},
		staleTime: Number.POSITIVE_INFINITY,
	});
};

export const useCreateMenu = () => {
	return useMutation({
		mutationFn: (menu: InsertMenu) => {
			if (menu.id) {
				console.log("update: ", menu.id);
				return treatyClient.api.menu.put(menu);
			} else {
				console.log("insert: ", menu.id);
				menu.id = undefined;
				return treatyClient.api.menu.post(menu);
			}
		},
	});
};

export const useDeleteMenu = () => {
	return useMutation({
		mutationFn: (id: number) => treatyClient.api.menu({ id }).delete(),
	});
};
