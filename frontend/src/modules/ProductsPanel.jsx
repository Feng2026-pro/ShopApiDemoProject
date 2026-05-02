import { useEffect, useState } from "react";
import { Button, Card, Form, Input, Modal, Popconfirm, Select, Space, Table } from "antd";
import { apiRequest } from "../api/client";

export default function ProductsPanel({ onSuccess, onError }) {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);

  async function loadProducts() {
    try {
      setLoading(true);
      const data = await apiRequest("/api/v1/products");
      setProducts(data.list || []);
    } catch (e) {
      onError(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function createProduct(values) {
    try {
      await apiRequest("/api/v1/products", { method: "POST", body: JSON.stringify(values) });
      createForm.resetFields();
      setCreating(false);
      onSuccess("商品创建成功");
      await loadProducts();
    } catch (e) {
      onError(e);
    }
  }

  async function deleteProduct(id) {
    try {
      await apiRequest(`/api/v1/products/${encodeURIComponent(id)}`, { method: "DELETE" });
      onSuccess("商品删除成功");
      await loadProducts();
    } catch (e) {
      onError(e);
    }
  }

  function openEdit(record) {
    setEditing(record);
    editForm.setFieldsValue({
      name: record.name,
      price: record.price,
      status: record.status
    });
  }

  async function submitEdit(values) {
    try {
      await apiRequest(`/api/v1/products/${encodeURIComponent(editing.id)}`, {
        method: "PUT",
        body: JSON.stringify(values)
      });
      setEditing(null);
      onSuccess("商品更新成功");
      await loadProducts();
    } catch (e) {
      onError(e);
    }
  }

  const columns = [
    { title: "ID", dataIndex: "id", ellipsis: true },
    { title: "名称", dataIndex: "name", width: 240 },
    { title: "价格", dataIndex: "price", width: 120 },
    { title: "状态", dataIndex: "status", width: 120 },
    {
      title: "操作",
      width: 160,
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除该商品？" onConfirm={() => deleteProduct(record.id)}>
            <Button size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  const filtered = products.filter((p) => {
    if (!query) return true;
    return p.name?.includes(query) || p.id?.includes(query);
  });

  return (
    <div className="module-wrap">
      <Card className="query-card">
        <Form layout="inline">
          <Form.Item label="关键词">
            <Input
              placeholder="商品名称/ID"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              allowClear
            />
          </Form.Item>
          <Form.Item>
            <Button onClick={() => setQuery("")}>重置</Button>
          </Form.Item>
          <Form.Item>
            <Button type="primary" onClick={() => setCreating(true)}>
              新建商品
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title="商品列表记录" className="table-card">
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={filtered}
          pagination={{ pageSize: 8 }}
        />
      </Card>

      <Modal
        open={creating}
        title="新建商品"
        onCancel={() => setCreating(false)}
        onOk={() => createForm.submit()}
        okText="创建"
      >
        <Form
          form={createForm}
          layout="vertical"
          onFinish={createProduct}
          initialValues={{ status: "ACTIVE" }}
        >
          <Form.Item name="name" label="名称" rules={[{ required: true, message: "请输入名称" }]}>
            <Input placeholder="商品名称" />
          </Form.Item>
          <Form.Item name="price" label="价格" rules={[{ required: true, message: "请输入价格" }]}>
            <Input placeholder="价格" />
          </Form.Item>
          <Form.Item name="status" label="状态">
            <Select
              options={[
                { value: "ACTIVE", label: "ACTIVE" },
                { value: "INACTIVE", label: "INACTIVE" }
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={Boolean(editing)}
        title="编辑商品"
        onCancel={() => setEditing(null)}
        onOk={() => editForm.submit()}
        okText="保存"
      >
        <Form form={editForm} layout="vertical" onFinish={submitEdit}>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="price" label="价格" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="status" label="状态" rules={[{ required: true }]}>
            <Select
              options={[
                { value: "ACTIVE", label: "ACTIVE" },
                { value: "INACTIVE", label: "INACTIVE" }
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
