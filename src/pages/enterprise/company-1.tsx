import { Card, Col, Row, Statistic, Typography } from "antd";

const { Title, Paragraph } = Typography;

export default function Company1Page() {
  return (
    <div className="p-4">
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Card>
            <Title level={3} className="!mb-2">
              Tổng quan doanh nghiệp
            </Title>
            <Paragraph className="!mb-0 text-gray-500">
              Trang này hiển thị tổng quan nhanh về tình hình hoạt động của doanh
              nghiệp (doanh thu, nhân sự, chi nhánh,...).
            </Paragraph>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Tổng doanh thu tháng" value={128_000_000} suffix="VNĐ" />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Số nhân viên" value={245} />
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Statistic title="Số chi nhánh" value={12} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}