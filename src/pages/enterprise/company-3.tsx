import { Card, Col, Form, InputNumber, Row, Select, Switch, Typography } from "antd";

const { Title, Paragraph } = Typography;

export default function Company3Page() {
  return (
    <div className="p-4">
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Title level={3} className="!mb-2">
              Cấu hình doanh nghiệp
            </Title>
            <Paragraph className="!mb-0 text-gray-500">
              Thiết lập chính sách và tham số hoạt động cho doanh nghiệp.
            </Paragraph>
          </Card>
        </Col>

        <Col span={24}>
          <Card title="Chính sách chung">
            <Form layout="vertical">
              <Form.Item label="Ngưỡng cảnh báo giảm doanh thu (%)">
                <InputNumber min={0} max={100} addonAfter="%" style={{ width: "100%" }} />
              </Form.Item>
              <Form.Item label="Khu vực ưu tiên">
                <Select
                  options={[
                    { label: "Miền Bắc", value: "north" },
                    { label: "Miền Trung", value: "central" },
                    { label: "Miền Nam", value: "south" },
                  ]}
                />
              </Form.Item>
              <Form.Item
                label="Tự động gửi email cảnh báo"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </Form>
          </Card>
        </Col>
      </Row>
    </div>
  );
}