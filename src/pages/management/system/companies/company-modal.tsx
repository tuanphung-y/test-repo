import React from "react";
import { Modal, Form, Input } from "antd";
import type { Company } from "#admin-dashboard/entity";

interface CompanyModalProps {
    formValue: Company;
    title: string;
    show: boolean;
    onOk: (values: Company) => void;
    onCancel: () => void;
}

const CompanyModal: React.FC<CompanyModalProps> = ({ formValue, title, show, onOk, onCancel }) => {
    const [form] = Form.useForm();

    const handleOk = () => {
        form.validateFields().then((values) => {
            onOk(values as Company);
        });
    };

    return (
        <Modal
            title={title}
            open={show}
            onOk={handleOk}
            onCancel={onCancel}
        >
            <Form form={form} initialValues={formValue} layout="vertical">
                <Form.Item name="name" label="Name" rules={[{ required: true, message: "Please enter the company name" }]}>
                    <Input />
                </Form.Item>
                <Form.Item name="email" label="Email" rules={[{ type: "email", message: "Please enter a valid email" }]}>
                    <Input />
                </Form.Item>
                {/* Add more fields as needed */}
            </Form>
        </Modal>
    );
};

export default CompanyModal;