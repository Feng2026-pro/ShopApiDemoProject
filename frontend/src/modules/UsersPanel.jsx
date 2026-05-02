import { useEffect, useState } from "react";
import { Button, Card, Form, Input, Modal, Popconfirm, Space, Table } from "antd";
import { apiRequest } from "../api/client";

export default function UsersPanel({ onSuccess, onError }) {
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [createForm] = Form.useForm();
  const [editForm] = Form.useForm();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);

  async function loadUsers() {
    try {
      setLoading(true);
      const data = await apiRequest("/api/v1/users");
      setUsers(data.list || []);
    } catch (e) {
      onError(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function createUser(values) {
    try {
      await apiRequest("/api/v1/users", { method: "POST", body: JSON.stringify(values) });
      createForm.resetFields();
      setCreating(false);
      onSuccess("用户创建成功");
      await loadUsers();
    } catch (e) {
      onError(e);
    }
  }

  async function deleteUser(id) {
    try {
      await apiRequest(`/api/v1/users/${encodeURIComponent(id)}`, { method: "DELETE" });
      onSuccess("用户删除成功");
      await loadUsers();
    } catch (e) {
      onError(e);
    }
  }

  function openEdit(record) {
    setEditing(record);
    editForm.setFieldsValue({ email: record.email || "", password: "" });
  }

  async function submitEdit(values) {
    try {
      const payload = {};
      if (values.email !== "") payload.email = values.email;
      if (values.password !== "") payload.password = values.password;
      await apiRequest(`/api/v1/users/${encodeURIComponent(editing.id)}`, {
        method: "PUT",
        body: JSON.stringify(payload)
      });
      setEditing(null);
      onSuccess("用户更新成功");
      await loadUsers();
    } catch (e) {
      onError(e);
    }
  }

  const columns = [
    { title: "ID", dataIndex: "id", ellipsis: true },
    { title: "用户名", dataIndex: "username", width: 160 },
    { title: "邮箱", dataIndex: "email", width: 220 },
    {
      title: "操作",
      width: 160,
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => openEdit(record)}>
            编辑
          </Button>
          <Popconfirm title="确认删除该用户？" onConfirm={() => deleteUser(record.id)}>
            <Button size="small" danger>
              删除
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  const filtered = users.filter((u) => {
    if (!query) return true;
    return u.username?.includes(query) || u.email?.includes(query) || u.id?.includes(query);
  });

  return (
    <div className="module-wrap">
      <Card className="query-card">
        <Form layout="inline">
          <Form.Item label="关键词">
            <Input
              placeholder="用户名/邮箱/ID"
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
              新建用户
            </Button>
          </Form.Item>
        </Form>
      </Card>

      <Card title="用户列表记录" className="table-card">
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
        title="新建用户"
        onCancel={() => setCreating(false)}
        onOk={() => createForm.submit()}
        okText="创建"
      >
        <Form form={createForm} layout="vertical" onFinish={createUser}>
          <Form.Item name="username" label="用户名" rules={[{ required: true, message: "请输入用户名" }]}>
            <Input placeholder="username" />
          </Form.Item>
          <Form.Item name="password" label="密码" rules={[{ required: true, message: "请输入密码" }]}>
            <Input.Password placeholder="password" />
          </Form.Item>
          <Form.Item name="email" label="邮箱">
            <Input placeholder="email" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        open={Boolean(editing)}
        title="编辑用户"
        onCancel={() => setEditing(null)}
        onOk={() => editForm.submit()}
        okText="保存"
      >
        <Form form={editForm} layout="vertical" onFinish={submitEdit}>
          <Form.Item name="email" label="邮箱">
            <Input placeholder="请输入邮箱" />
          </Form.Item>
          <Form.Item name="password" label="新密码">
            <Input.Password placeholder="留空则不修改密码" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
