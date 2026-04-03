import type { Organization } from "#admin-dashboard/entity";
import apiClient from "../apiClient";

export enum OrgApi {
  OrgTree = "/organizational/organizational/tree",
}

const getOrgList = () =>
  apiClient.get<Organization[]>({
    url: OrgApi.OrgTree,
  });
const createOrg = (data: Partial<Organization>) =>
  apiClient.post({
    url: "/organizational",
    data,
  });
const deleteOrg = (id:number) =>
  apiClient.delete({
    url: `/organizational/${id}`,
  })  
const updateOrg = (data: Partial<Organization>,id:number) =>
  apiClient.put({
    url:`/organizational/${id}`,
    data
  })

export default {
  getOrgList,
  createOrg,
  deleteOrg,
  updateOrg
};