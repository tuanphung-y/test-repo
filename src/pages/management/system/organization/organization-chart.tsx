import orgService from "@admin-dashboard/api/services/orgService";
import { IconButton, Iconify } from "@admin-dashboard/components/icon";
import { themeVars } from "@admin-dashboard/theme/theme.css";
import { rgbAlpha } from "@admin-dashboard/utils/theme";
import { useQueryClient } from "@tanstack/react-query";
import { Tree, TreeNode } from "react-organizational-chart";
import styled from "styled-components";
import type { Organization } from "#admin-dashboard/entity";
import { Dropdown } from "antd";
import type { MenuProps } from "antd";

type Props = {
	organizations?: Organization[];
	onAdd: (org: Organization) => void;
	onEdit: (org: Organization) => void;
	onDelete: (org: Organization) => void;
};
export default function OrganizationChart({ 
	organizations = [],
	onAdd,
	onEdit,
	onDelete,

}: Props) {
	return (
		<Tree
			lineWidth="1px"
			lineColor={themeVars.colors.palette.primary.default}
			lineBorderRadius="24px"
			label={<StyledNode>Root</StyledNode>}
		>
			{organizations.map((org) => (
				<OrganizationChartTreeNode 
				key={org.id} 
				organization={org}
				onAdd={onAdd}
				onEdit={onEdit}
				onDelete={onDelete}

				/>
			))}
		</Tree>
	);
}

type OrganizationChartTreeNodeProps = {
	organization: Organization;
	onAdd: (org:Organization) => void;
	onEdit: (org:Organization) => void;
	onDelete: (org:Organization) => void;	
};
function OrganizationChartTreeNode({
	organization,
	onAdd,
	onEdit,
	onDelete
}: OrganizationChartTreeNodeProps) {
	

	const items: MenuProps["items"] = [
		{
			key: "add",
			label: "Add child",
			onClick: () => onAdd(organization),
		},
		{
			key: "edit",
			label: "Edit",
			onClick: () => onEdit(organization),
		},
		{
			key: "delete",
			label: "Delete",
			danger: true,
			onClick: () => onDelete(organization),
		},
	];

	return (
		<TreeNode
			label={
				<StyledNode>
					<div style={{ display: "flex", alignItems: "center", gap: 8 }}>
						<span>{organization.name}</span>

						<Dropdown menu={{ items }} trigger={["click"]}>
							<IconButton>
								<Iconify icon="mdi:dots-vertical" size={18} />
							</IconButton>
						</Dropdown>
					</div>
				</StyledNode>
			}
		>
			{organization.children?.map((org) => (
				<OrganizationChartTreeNode 
				key={org.id} 
				organization={org}
				onAdd={onAdd}
				onEdit={onEdit}
				onDelete={onDelete}
				/>
			))}
		</TreeNode>
	);
}

const StyledNode = styled.div`
  transition: box-shadow 300ms cubic-bezier(0.4, 0, 0.2, 1) 0ms;
  overflow: hidden;
  position: relative;
  z-index: 0;
  padding: 16px;
  border-radius: 12px;
  display: inline-flex;
  text-transform: capitalize;
  color: ${themeVars.colors.palette.primary.default};
  background-color: ${rgbAlpha(themeVars.colors.palette.primary.lightChannel, 0.2)};
  border: 1px solid ${rgbAlpha(themeVars.colors.palette.primary.darkerChannel, 0.24)};
`;
