import { useState } from "react";
import {
  App as AntdApp,
  Breadcrumb,
  Button,
  Form,
  Input,
  Layout,
  Menu,
  Typography
} from "antd";
import {
  DatabaseOutlined,
  LogoutOutlined,
  ShopOutlined,
  ShoppingCartOutlined,
  UserOutlined
} from "@ant-design/icons";
import InventoryPanel from "./modules/InventoryPanel";
import OrdersPanel from "./modules/OrdersPanel";
import ProductsPanel from "./modules/ProductsPanel";
import UsersPanel from "./modules/UsersPanel";
import { apiRequest, clearAuth, getToken, isAuthed, saveAuth } from "./api/client";

const { Header, Sider, Content } = Layout;
const { Title } = Typography;

const menuItems = [
  { key: "users", icon: <UserOutlined />, label: "用户管理" },
  { key: "products", icon: <ShopOutlined />, label: "商品管理" },
  { key: "inventory", icon: <DatabaseOutlined />, label: "库存管理" },
  { key: "orders", icon: <ShoppingCartOutlined />, label: "订单管理" }
];

function Login({ onSuccess }) {
  const [form] = Form.useForm();
  const { message } = AntdApp.useApp();

  async function handleLogin(values) {
    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify(values),
        headers: {}
      });
      saveAuth(data);
      message.success("登录成功");
      onSuccess();
    } catch (err) {
      message.error(err.message);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <Title level={3}>Demo 管理后台</Title>
        <Form
          form={form}
          layout="vertical"
          initialValues={{ username: "admin", password: "admin123" }}
          onFinish={handleLogin}
        >
          <Form.Item label="用户名" name="username" rules={[{ required: true }]}>
            <Input placeholder="请输入用户名" />
          </Form.Item>
          <Form.Item label="密码" name="password" rules={[{ required: true }]}>
            <Input.Password placeholder="请输入密码" />
          </Form.Item>
          <Button type="primary" htmlType="submit" block>
            登录
          </Button>
        </Form>
      </div>
    </div>
  );
}

export default function App() {
  const [authed, setAuthed] = useState(isAuthed());
  const [activeTab, setActiveTab] = useState("users");
  const { message } = AntdApp.useApp();

  function logout() {
    clearAuth();
    setAuthed(false);
    message.success("已退出登录");
  }

  if (!authed) {
    return <Login onSuccess={() => setAuthed(true)} />;
  }

  const commonProps = {
    onError: (e) => {
      if (e?.code === 401 || !getToken()) {
        clearAuth();
        setAuthed(false);
      }
      message.error(e.message || "请求失败");
    },
    onSuccess: (msg) => message.success(msg)
  };

  const panelMap = {
    users: <UsersPanel {...commonProps} />,
    products: <ProductsPanel {...commonProps} />,
    inventory: <InventoryPanel {...commonProps} />,
    orders: <OrdersPanel {...commonProps} />
  };

  return (
    <Layout className="app-layout">
      <Sider width={240} className="app-sider">
        <div className="sider-logo">Matrix Admin</div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[activeTab]}
          items={menuItems}
          onClick={({ key }) => setActiveTab(key)}
        />
      </Sider>
      <Layout>
        <Header className="app-header">
          <Breadcrumb
            items={[
              { title: "业务管理" },
              { title: menuItems.find((i) => i.key === activeTab)?.label || "" }
            ]}
          />
          <Button icon={<LogoutOutlined />} onClick={logout}>
            退出
          </Button>
        </Header>
        <Content className="app-content">{panelMap[activeTab]}</Content>
      </Layout>
    </Layout>
  );
}
