import { useEffect, useMemo, useState } from "react";
import {
  Button,
  Card,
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

export default function InventoryPanel({ onSuccess, onError }) {
  const [rows, setRows] = useState([]);
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [actioning, setActioning] = useState(null);
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [actionForm] = Form.useForm();

  async function loadInventoryRows() {
    try {
      setLoading(true);
      const productData = await apiRequest("/api/v1/products");
      const list = productData.list || [];
      setProducts(list);
      const invResults = await Promise.all(
        list.map(async (p) => {
          const inv = await apiRequest(`/api/v1/inventory/${encodeURIComponent(p.id)}`);
          return {
            key: p.id,
            productId: p.id,
            productName: p.name,
            status: p.status,
            stock: Number(inv.stock || 0),
            reserved: Number(inv.reserved || 0)
          };
        })
      );
      setRows(invResults);
    } catch (e) {
      onError(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInventoryRows();
  }, []);

  async function createInventory(values) {
    try {
      const quantity = Number(values.stock || 0);
      if (quantity > 0) {
        await apiRequest("/api/v1/inventory/inbound", {
          method: "POST",
          body: JSON.stringify({
            productId: values.productId,
            quantity
          })
        });
      }
      setCreating(false);
      createForm.resetFields();
      onSuccess("库存记录创建成功");
      await loadInventoryRows();
    } catch (e) {
      onError(e);
    }
  }

  function openEdit(record) {
    setEditing(record);
    editForm.setFieldsValue({
      productId: record.productId,
      stock: record.stock
    });
  }

  async function submitEdit(values) {
    try {
      const current = Number(editing.stock || 0);
      const target = Number(values.stock || 0);
      const delta = target - current;
      if (delta !== 0) {
        await apiRequest("/api/v1/inventory/adjust", {
          method: "POST",
          body: JSON.stringify({ productId: editing.productId, delta })
        });
      }
      setEditing(null);
      onSuccess("库存修改成功");
      await loadInventoryRows();
    } catch (e) {
      onError(e);
    }
  }

  async function submitAction(values) {
    try {
      if (actioning?.type === "inbound") {
        await apiRequest("/api/v1/inventory/inbound", {
          method: "POST",
          body: JSON.stringify({ productId: actioning.record.productId, quantity: Number(values.value) })
        });
        onSuccess("入库成功");
      } else {
        await apiRequest("/api/v1/inventory/adjust", {
          method: "POST",
          body: JSON.stringify({ productId: actioning.record.productId, delta: Number(values.value) })
        });
        onSuccess("库存调整成功");
      }
      setActioning(null);
      actionForm.resetFields();
      await loadInventoryRows();
    } catch (e) {
      onError(e);
    }
  }

  const filtered = useMemo(() => {
    return rows.filter((r) => {
      if (!query) return true;
      return (
        r.productId.includes(query) ||
        r.productName?.includes(query) ||
        String(r.stock).includes(query)
      );
    });
  }, [rows, query]);

  const columns = [
    { title: "商品ID", dataIndex: "productId", width: 220 },
    { title: "商品名称", dataIndex: "productName", width: 220 },
    {
      title: "状态",
      dataIndex: "status",
      width: 120,
      render: (v) => <Tag color={v === "ACTIVE" ? "blue" : "default"}>{v}</Tag>
    },
    { title: "库存", dataIndex: "stock", width: 120 },
    { title: "占用", dataIndex: "reserved", width: 120 },
    {
      title: "操作",
      width: 260,
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Button
            size="small"
            onClick={() => {
              setActioning({ type: "inbound", record });
              actionForm.setFieldsValue({ value: 1 });
            }}
          >
            入库
          </Button>
          <Button
            size="small"
            onClick={() => {
              setActioning({ type: "adjust", record });
              actionForm.setFieldsValue({ value: -1 });
            }}
          >
            调整
          </Button>
          <Popconfirm title="确认刷新该记录?" onConfirm={loadInventoryRows}>
            <Button size="small">刷新</Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="module-wrap">
      <Card className="query-card">
        <Form layout="inline">
          <Form.Item label="关键词">
            <Input
              placeholder="商品ID/名称/库存"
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
              新增库存
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title="库存列表记录" className="table-card">
        <Table
          rowKey="productId"
          loading={loading}
          columns={columns}
          dataSource={filtered}
          pagination={{ pageSize: 8, showSizeChanger: true }}
        />
      </Card>

      <Modal
        open={creating}
        title="新增库存记录"
        onCancel={() => setCreating(false)}
        onOk={() => createForm.submit()}
        okText="创建"
      >
        <Form form={createForm} layout="vertical" onFinish={createInventory}>
          <Form.Item name="productId" label="商品ID" rules={[{ required: true }]}>
            <Select
              showSearch
              placeholder="请选择商品"
              options={products.map((p) => ({ label: `${p.name} (${p.id})`, value: p.id }))}
            />
          </Form.Item>
          <Form.Item name="stock" label="初始库存" initialValue={0}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={Boolean(editing)}
        title="编辑库存"
        onCancel={() => setEditing(null)}
        onOk={() => editForm.submit()}
        okText="保存"
      >
        <Form form={editForm} layout="vertical" onFinish={submitEdit}>
          <Form.Item name="productId" label="商品ID">
            <Input disabled />
          </Form.Item>
          <Form.Item name="stock" label="目标库存" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={Boolean(actioning)}
        title={actioning?.type === "inbound" ? "库存入库" : "库存调整"}
        onCancel={() => setActioning(null)}
        onOk={() => actionForm.submit()}
        okText="提交"
      >
        <Form form={actionForm} layout="vertical" onFinish={submitAction}>
          <Form.Item label="商品ID">
            <Input value={actioning?.record?.productId} disabled />
          </Form.Item>
          <Form.Item
            name="value"
            label={actioning?.type === "inbound" ? "入库数量" : "调整值"}
            rules={[{ required: true }]}
          >
            <InputNumber style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
