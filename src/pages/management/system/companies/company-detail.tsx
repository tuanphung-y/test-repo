import { useParams, useNavigate } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, Descriptions, Empty, Spin, Space, Tag } from "antd";
import { Iconify } from "@admin-dashboard/components/icon";
import companyService from "@admin-dashboard/api/services/companyService";

export default function CompanyDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    const { data: company, isLoading, isError } = useQuery({
        queryKey: ["company", id],
        queryFn: () => companyService.getCompanyDetail(Number(id)),
        enabled: !!id,
    });

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Spin size="large" tip="Loading..." />
            </div>
        );
    }

    if (isError || !company) {
        return (
            <div className="p-6">
                <Button 
                    onClick={() => navigate(-1)}
                    icon={<Iconify icon="solar:arrow-left-bold" />}
                    className="mb-4"
                >
                    Back
                </Button>
                <Empty description="Company not found" />
            </div>
        );
    }

    return (
        <div className="p-6">
            <Space direction="vertical" size="large" className="w-full">
                <Button 
                    onClick={() => navigate(-1)}
                    icon={<Iconify icon="solar:arrow-left-bold" />}
                >
                    Back to Companies
                </Button>

                <Card
                    title={
                        <div className="flex items-center justify-between">
                            <h2 className="!mb-0">{company.name}</h2>
                            <Tag color={company.status === "active" ? "success" : "error"}>
                                {company.status?.toUpperCase()}
                            </Tag>
                        </div>
                    }
                >
                    <Descriptions
                        bordered
                        column={{ xxl: 2, xl: 2, lg: 2, md: 2, sm: 1, xs: 1 }}
                        size="middle"
                    >
                        <Descriptions.Item label="Company Name">
                            {company.name}
                        </Descriptions.Item>
                        <Descriptions.Item label="Slug">
                            {company.slug}
                        </Descriptions.Item>

                        <Descriptions.Item label="Email">
                            <a href={`mailto:${company.email}`}>{company.email}</a>
                        </Descriptions.Item>
                        <Descriptions.Item label="Phone">
                            <a href={`tel:${company.phone}`}>{company.phone}</a>
                        </Descriptions.Item>

                        <Descriptions.Item label="Website">
                            {company.website ? (
                                <a href={company.website} target="_blank" rel="noopener noreferrer">
                                    {company.website}
                                </a>
                            ) : (
                                <span>-</span>
                            )}
                        </Descriptions.Item>
                        <Descriptions.Item label="Address">
                            {company.address || "-"}
                        </Descriptions.Item>

                        <Descriptions.Item label="City">
                            {company.city || "-"}
                        </Descriptions.Item>
                        <Descriptions.Item label="Country">
                            {company.country || "-"}
                        </Descriptions.Item>

                        <Descriptions.Item label="Industry">
                            {company.industry || "-"}
                        </Descriptions.Item>
                        <Descriptions.Item label="Company Size">
                            <Tag color={
                                company.size === "large" ? "red" : 
                                company.size === "medium" ? "orange" : "green"
                            }>
                                {company.size?.toUpperCase()}
                            </Tag>
                        </Descriptions.Item>
                    </Descriptions>
                </Card>

                <Card title="Additional Information">
                    <Descriptions
                        bordered
                        column={{ xxl: 1, xl: 1, lg: 1, md: 1, sm: 1, xs: 1 }}
                        size="middle"
                    >
                        <Descriptions.Item label="Status">
                            <Tag color={company.status === "active" ? "success" : "error"}>
                                {company.status === "active" ? "Active" : "Inactive"}
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label="ID">
                            <code>{company.id}</code>
                        </Descriptions.Item>
                    </Descriptions>
                </Card>
            </Space>
        </div>
    );
}