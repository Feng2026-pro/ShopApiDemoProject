import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
  Descriptions,
  Drawer,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Table,
  Tag
} from "antd";
import { apiRequest } from "../api/client";

const statusTextMap = {
  CREATED: "待处理",
  PAID: "已支付",
  CANCELLED: "已取消",
  DONE: "已完成"
};

export default function OrdersPanel({ onSuccess, onError }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [products, setProducts] = useState([]);

  async function loadOrders() {
    try {
      setLoading(true);
      const data = await apiRequest("/api/v1/orders");
      setOrders(data.list || []);
    } catch (e) {
      onError(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadProducts() {
    try {
      const data = await apiRequest("/api/v1/products");
      setProducts(data.list || []);
    } catch (e) {
      onError(e);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function placeOrder(values) {
    try {
      await apiRequest("/api/v1/orders/place", {
        method: "POST",
        body: JSON.stringify({
          items: [{ productId: values.productId, quantity: Number(values.quantity) }]
        })
      });
      setCreating(false);
      createForm.resetFields();
      onSuccess("订单创建成功");
      await loadOrders();
    } catch (e) {
      onError(e);
    }
  }

  async function updateOrder(values) {
    try {
      await apiRequest(`/api/v1/orders/${encodeURIComponent(editing.id)}/status`, {
        method: "PUT",
        body: JSON.stringify({ status: values.status })
      });
      setEditing(null);
      onSuccess("订单状态更新成功");
      await loadOrders();
    } catch (e) {
      onError(e);
    }
  }

  async function removeOrder(orderId) {
    try {
      await apiRequest(`/api/v1/orders/${encodeURIComponent(orderId)}`, { method: "DELETE" });
      onSuccess("订单删除成功");
      await loadOrders();
    } catch (e) {
      onError(e);
    }
  }

  async function openDetail(record) {
    try {
      const data = await apiRequest(`/api/v1/orders/${encodeURIComponent(record.id)}`);
      setDetail(data);
    } catch (e) {
      onError(e);
    }
  }

  function openEdit(record) {
    setEditing(record);
    editForm.setFieldsValue({ status: record.status });
  }

  const columns = [
    { title: "订单ID", dataIndex: "id", ellipsis: true },
    {
      title: "状态",
      dataIndex: "status",
      width: 120,
      render: (v) => (
        <Tag color={v === "DONE" ? "green" : v === "CANCELLED" ? "red" : "blue"}>
          {statusTextMap[v] || v}
        </Tag>
      )
    },
    { title: "金额", dataIndex: "amount", width: 120 },
    {
      title: "明细条数",
      width: 120,
      render: (_, record) => record.items?.length || 0
    },
    {
      title: "总数量",
      width: 120,
      render: (_, record) =>
        (record.items || []).reduce((sum, item) => sum + Number(item.quantity || 0), 0)
    },
    {
      title: "操作",
      width: 280,
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => openDetail(record)}>
            详情
          </Button>
          <Button size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除该订单?" onConfirm={() => removeOrder(record.id)}>
            <Button size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (!query) return true;
      return o.id?.includes(query) || o.status?.includes(query) || String(o.amount).includes(query);
    });
  }, [orders, query]);

  return (
    <div className="module-wrap">
      <Card className="query-card" title="查询条件">
        <Form layout="inline">
          <Form.Item label="关键词">
            <Input
              placeholder="订单ID/状态/金额"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              style={{ width: 260 }}
              allowClear
            />
          </Form.Item>
          <Form.Item>
            <Button onClick={() => setQuery("")}>重置</Button>
          </Form.Item>
          <Form.Item>
            <Button type="primary" onClick={() => setCreating(true)}>
              新建订单
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card
        title="订单列表记录"
        className="table-card"
        extra={
          <Space>
            <Button onClick={loadOrders}>刷新</Button>
          </Space>
        }
      >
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
        title="新建订单"
        onCancel={() => setCreating(false)}
        onOk={() => createForm.submit()}
        okText="创建"
      >
        <Form form={createForm} layout="vertical" onFinish={placeOrder}>
          <Form.Item name="productId" label="商品" rules={[{ required: true }]}>
            <Select
              showSearch
              options={products.map((p) => ({ label: `${p.name} (${p.id})`, value: p.id }))}
            />
          </Form.Item>
          <Form.Item name="quantity" label="数量" rules={[{ required: true }]}>
            <InputNumber min={1} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={Boolean(editing)}
        title="编辑订单状态"
        onCancel={() => setEditing(null)}
        onOk={() => editForm.submit()}
        okText="保存"
      >
        <Form form={editForm} layout="vertical" onFinish={updateOrder}>
          <Form.Item name="status" label="状态" rules={[{ required: true }]}>
            <Select
              options={[
                { value: "CREATED", label: "待处理", disabled: true },
                { value: "PAID", label: "已支付" },
                { value: "CANCELLED", label: "已取消" },
                { value: "DONE", label: "已完成" }
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      <Drawer
        title="订单详情"
        width={520}
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
      >
        {detail && (
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="订单ID">{detail.id}</Descriptions.Item>
            <Descriptions.Item label="用户ID">{detail.userId}</Descriptions.Item>
            <Descriptions.Item label="状态">{statusTextMap[detail.status] || detail.status}</Descriptions.Item>
            <Descriptions.Item label="金额">{detail.amount}</Descriptions.Item>
            <Descriptions.Item label="是否回补">{String(detail.restocked)}</Descriptions.Item>
            <Descriptions.Item label="明细">
              {(detail.items || []).map((it) => (
                <div key={`${it.productId}-${it.quantity}`}>
                  {it.productName} / {it.productId} / x{it.quantity} / {it.lineAmount}
                </div>
              ))}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Drawer>
    </div>
  );
}
