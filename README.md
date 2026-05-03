# Demo API 服务

用于接口自动化测试的示例后端服务，提供登录认证与用户相关 CRUD 能力，数据存储在 MySQL。

## 功能概览

- 用户登录（返回 token）
- 当前用户信息查询
- 用户列表、创建、查询、更新、删除
- 统一响应结构：`{"code": 200, "msg": "success", "data": ...}`

## 环境准备

在项目根目录安装依赖：

```bash
pip install -r requirements.txt
```

或：

```bash
python -m pip install -r requirements.txt
```

## 数据库配置

通过环境变量 `DEMO_DATABASE_URL` 配置连接串（默认与 `db.py` 中 `DEFAULT_DB_URL` 一致）：

`mysql+pymysql://root:123456@localhost:3306/demo_project?charset=utf8mb4`

PowerShell 示例：

```bash
$env:DEMO_DATABASE_URL="mysql+pymysql://root:123456@localhost:3306/demo_project?charset=utf8mb4"
```

说明：

- 首次启动会自动建表
- 空库会自动写入演示用户和演示商品

## 启动服务

在项目根目录执行：

```bash
python app.py
```

可选配置：

- 默认端口：`11011`
- 修改端口（PowerShell）：

```bash
$env:DEMO_PORT="8080"; python app.py
```

访问地址：`http://localhost:11011`

说明：token 保存在内存中，服务重启后需要重新登录获取新 token。

## 演示账号

| 用户名 | 密码 |
| --- | --- |
| admin | admin123 |
| test | test123 |

## 认证方式

- 登录接口：`POST /auth/login`
- 请求体：`{"username":"...","password":"..."}`
- 登录成功后，在需认证接口请求头中携带：
  `Authorization: Bearer <token>`

## 接口列表

| 方法 | 路径 | 说明 | 认证 |
| --- | --- | --- | --- |
| POST | /auth/login | 登录，返回 token | 否 |
| GET | /api/v1/user | 获取当前用户信息 | 是 |
| GET | /api/v1/users | 用户列表 | 是 |
| POST | /api/v1/users | 创建用户 | 是 |
| GET | /api/v1/users/{id} | 获取指定用户 | 是 |
| PUT | /api/v1/users/{id} | 更新用户 | 是 |
| DELETE | /api/v1/users/{id} | 删除用户 | 是 |

## 调用示例

登录：

```bash
curl -X POST http://localhost:11011/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

获取当前用户（需 token）：

```bash
curl -X GET http://localhost:11011/api/v1/user \
  -H "Authorization: Bearer <你的token>"
```

创建用户：

```bash
curl -X POST http://localhost:11011/api/v1/users \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"username":"newuser","password":"pass123","email":"new@demo.com"}'
```

## 与自动化测试联动

本服务可直接作为自动化测试目标：

1. 启动服务：`python app.py`
2. 执行 Excel 用例时指定：`--base-url http://localhost:11011`
3. 配置账号变量：`TEST_USER=admin`、`TEST_PASS=admin123`

更多说明见项目根目录 [README.md](../README.md)。

## React 管理界面（前后端分端口）

前端目录：`frontend`

1) 启动后端 API（项目根目录）：

```bash
python app.py
```

2) 启动前端（`frontend` 目录）：

```bash
npm install
npm run dev
```

默认地址：

- 后端：`http://localhost:11011`
- 前端：`http://localhost:5173`

补充说明：

- Vite 已代理 `/api` 与 `/auth` 到 Flask（`http://127.0.0.1:11011`）
- 登录成功后 token 存于浏览器 `sessionStorage`
- 支持用户、商品、库存、订单四个模块的基础 CRUD/状态操作
