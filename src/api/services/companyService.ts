import apiClient from "../apiClient";
import type { Company } from "#admin-dashboard/entity";

const companyService = {
    async getCompanyList() {
        return await apiClient.get<Company[]>({ url: "/companies" });
    },

    async getCompanyDetail(id: number) {
        return await apiClient.get<Company>({ url: `/companies/${id}` });
    },

    async createCompany(data: Omit<Company, "id" | "createdAt" | "updatedAt">) {
        return await apiClient.post<Company[]>({ url: "/companies", data });
    },

    async updateCompany(data: Partial<Company>, id: number) {
        return await apiClient.put<Company[]>({ url: `/companies/${id}`, data });
    },

    async deleteCompany(id: number) {
        return await apiClient.delete<any>({ url: `/companies/${id}` });
    },
};

export default companyService;