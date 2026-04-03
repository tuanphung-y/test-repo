import { Button, Card, Space, Table, Tag, Typography } from "antd";

const { Title, Paragraph } = Typography;

interface CompanyRow {
  id: number;
  name: string;
  industry: string;
  city: string;
  status: "active" | "inactive";
}

const dataSource: CompanyRow[] = [
  { id: 1, name: "Công ty A", industry: "Công nghệ", city: "Hà Nội", status: "active" },
  { id: 2, name: "Công ty B", industry: "Tài chính", city: "TP. HCM", status: "inactive" },
  { id: 3, name: "Công ty C", industry: "Bán lẻ", city: "Đà Nẵng", status: "active" },
];

export default function Company2Page() {
  return (
    <div className="p-4">
      <Space direction="vertical" size="large" className="w-full">
        <Card>
          <Space className="w-full justify-between" align="start">
            <div>
              <Title level={3} className="!mb-2">
                Danh sách doanh nghiệp
              </Title>
              <Paragraph className="!mb-0 text-gray-500">
                Nơi quản lý toàn bộ doanh nghiệp trong hệ thống.
              </Paragraph>
            </div>
            <Button type="primary">Thêm doanh nghiệp</Button>
          </Space>
        </Card>

        <Card>
          <Table
            rowKey="id"
            dataSource={dataSource}
            columns={[
              { title: "ID", dataIndex: "id", width: 80 },
              { title: "Tên doanh nghiệp", dataIndex: "name" },
              { title: "Ngành nghề", dataIndex: "industry" },
              { title: "Thành phố", dataIndex: "city" },
              {
                title: "Trạng thái",
                dataIndex: "status",
                render: (value: CompanyRow["status"]) => (
                  <Tag color={value === "active" ? "success" : "error"}>
                    {value === "active" ? "Đang hoạt động" : "Ngừng hoạt động"}
                  </Tag>
                ),
              },
              {
                title: "Hành động",
                render: () => <Button type="link">Xem chi tiết</Button>,
              },
            ]}
          />
        </Card>
      </Space>
    </div>
  );
}