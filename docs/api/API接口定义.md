# 接口定义

除「用户登录」外，以下需鉴权接口均须在请求头携带：`Authorization: Bearer <token>`（`token` 由登录接口返回）。

统一响应体为 JSON。外层通用字段（各接口示例中不再逐条重复解释）：`code`（业务码，200 表示成功）、`msg`（失败时为错误说明）、`data`（业务载荷，失败时多为 `null`）。本项目无链路追踪字段，文档不列 `traceId`。HTTP 状态码与 `code` 在 demo 中通常一致。

---

## 1. 认证与用户

### 1.1 用户登录

**说明**：校验用户名与密码，成功则签发 token 并返回用户 id。

**路径**：`/auth/login`

**请求方法**：POST

**请求体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| username | String | 否 | 登录名 |
| password | String | 否 | 密码 |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| token | String | 否 | 后续请求 Bearer token |
| userId | String | 否 | 用户 id |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "token": "550e8400-e29b-41d4-a716-446655440000",
    "userId": "1"
  }
}
```

### 1.2 当前用户信息

**说明**：根据 token 解析当前登录用户的基础信息。

**路径**：`/api/v1/user`

**请求方法**：GET

**请求体**：无

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| userId | String | 否 | 用户 id |
| username | String | 否 | 用户名 |
| email | String | 否 | 邮箱 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "userId": "1",
    "username": "admin",
    "email": "admin@demo.com"
  }
}
```

### 1.3 用户列表

**说明**：返回内存中的全部用户摘要（不含密码）。

**路径**：`/api/v1/users`

**请求方法**：GET

**请求体**：无

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| list | List\<UserItem> | 否 | 用户条目列表 |
| total | Integer | 否 | 列表长度 |

**UserItem 描述**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 用户 id |
| username | String | 否 | 用户名 |
| email | String | 否 | 邮箱 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "list": [
      { "id": "1", "username": "admin", "email": "admin@demo.com" }
    ],
    "total": 1
  }
}
```

### 1.4 创建用户

**说明**：新增用户；用户名不可重复。

**路径**：`/api/v1/users`

**请求方法**：POST

**请求体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| username | String | 否 | 新用户名 |
| password | String | 否 | 密码 |
| email | String | 是 | 邮箱，默认空字符串 |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 新用户 id |
| username | String | 否 | 用户名 |
| email | String | 否 | 邮箱 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "username": "newuser",
    "email": "new@demo.com"
  }
}
```

### 1.5 获取单个用户

**说明**：按用户 id 查询用户摘要。

**路径**：`/api/v1/users/{userId}`

**请求方法**：GET

**请求体**：无

**路径参数**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| userId | String | 否 | 用户 id |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 用户 id |
| username | String | 否 | 用户名 |
| email | String | 否 | 邮箱 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": "1",
    "username": "admin",
    "email": "admin@demo.com"
  }
}
```

### 1.6 更新用户

**说明**：按 id 更新邮箱或密码；未传的字段不修改。

**路径**：`/api/v1/users/{userId}`

**请求方法**：PUT

**路径参数**：同 1.5

**请求体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| email | String | 是 | 新邮箱 |
| password | String | 是 | 新密码 |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 用户 id |
| username | String | 否 | 用户名 |
| email | String | 否 | 邮箱 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": "1",
    "username": "admin",
    "email": "admin@new.com"
  }
}
```

### 1.7 删除用户

**说明**：按 id 删除用户，并清理该用户持有的一个 token（实现上仅移除匹配到的首条 token）。

**路径**：`/api/v1/users/{userId}`

**请求方法**：DELETE

**路径参数**：同 1.5

**请求体**：无

**响应体**：成功时 `data` 为 `null`。

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": null
}
```

---

## 2. 商品管理

### 2.1 商品列表

**说明**：返回全部商品。

**路径**：`/api/v1/products`

**请求方法**：GET

**请求体**：无

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| list | List\<Product> | 否 | 商品列表 |
| total | Integer | 否 | 数量 |

**Product 描述**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 商品 id |
| name | String | 否 | 名称 |
| price | BigDecimal | 否 | 单价 |
| status | String | 否 | `ACTIVE` / `INACTIVE` |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "list": [
      { "id": "p1001", "name": "机械键盘", "price": 399.0, "status": "ACTIVE" }
    ],
    "total": 1
  }
}
```

### 2.2 创建商品

**说明**：创建商品并初始化库存记录（`stock` 0、`reserved` 0）。

**路径**：`/api/v1/products`

**请求方法**：POST

**请求体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| name | String | 否 | 商品名称 |
| price | BigDecimal | 否 | 单价，须 ≥ 0 |
| status | String | 是 | 默认 `ACTIVE`；仅 `ACTIVE` / `INACTIVE` |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 商品 id |
| name | String | 否 | 名称 |
| price | BigDecimal | 否 | 单价 |
| status | String | 否 | `ACTIVE` / `INACTIVE` |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": "uuid-...",
    "name": "显示器",
    "price": 1999.0,
    "status": "ACTIVE"
  }
}
```

### 2.3 获取单个商品

**说明**：按商品 id 查询商品详情。

**路径**：`/api/v1/products/{productId}`

**请求方法**：GET

**请求体**：无

**路径参数**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| productId | String | 否 | 商品 id |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 商品 id |
| name | String | 否 | 名称 |
| price | BigDecimal | 否 | 单价 |
| status | String | 否 | `ACTIVE` / `INACTIVE` |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": "p1001",
    "name": "机械键盘",
    "price": 399.0,
    "status": "ACTIVE"
  }
}
```

### 2.4 更新商品

**说明**：按 id 部分更新商品；仅传入的字段会被修改。

**路径**：`/api/v1/products/{productId}`

**请求方法**：PUT

**路径参数**：同 2.3

**请求体**（均为可选，传入则更新）

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| name | String | 是 | 名称，不能为空串 |
| price | BigDecimal | 是 | 单价 ≥ 0 |
| status | String | 是 | `ACTIVE` / `INACTIVE` |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 商品 id |
| name | String | 否 | 名称 |
| price | BigDecimal | 否 | 单价 |
| status | String | 否 | `ACTIVE` / `INACTIVE` |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": "p1001",
    "name": "机械键盘 Pro",
    "price": 429.0,
    "status": "ACTIVE"
  }
}
```

### 2.5 删除商品

**说明**：若 `stock` 或 `reserved` 大于 0 则不允许删除。

**路径**：`/api/v1/products/{productId}`

**请求方法**：DELETE

**路径参数**：同 2.3

**请求体**：无

**响应体**：成功时 `data` 为 `null`（无额外字段表）。

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": null
}
```

---

## 3. 库存管理

### 3.1 查询商品库存

**说明**：返回指定商品的库存快照；商品须已存在。

**路径**：`/api/v1/inventory/{productId}`

**请求方法**：GET

**路径参数**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| productId | String | 否 | 商品 id |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| productId | String | 否 | 商品 id |
| stock | Integer | 否 | 可售/在库数量（业务 demo 中与下单扣减联动） |
| reserved | Integer | 否 | 已下单占用数量 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "productId": "p1001",
    "stock": 10,
    "reserved": 0
  }
}
```

### 3.2 入库

**说明**：按数量增加可售库存 `stock`。

**路径**：`/api/v1/inventory/inbound`

**请求方法**：POST

**请求体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| productId | String | 否 | 商品 id |
| quantity | Integer | 否 | 入库数量，须 > 0 |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| productId | String | 否 | 商品 id |
| stock | Integer | 否 | 在库数量 |
| reserved | Integer | 否 | 已下单占用数量 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "productId": "p1001",
    "stock": 20,
    "reserved": 0
  }
}
```

### 3.3 库存调整

**说明**：对 `stock` 做增量调整；`delta` 为负时若会导致 `stock` 小于 0 则失败。

**路径**：`/api/v1/inventory/adjust`

**请求方法**：POST

**请求体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| productId | String | 否 | 商品 id |
| delta | Integer | 否 | 库存增量，不能为 0 |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| productId | String | 否 | 商品 id |
| stock | Integer | 否 | 在库数量 |
| reserved | Integer | 否 | 已下单占用数量 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "productId": "p1001",
    "stock": 8,
    "reserved": 2
  }
}
```

---

## 4. 订单管理

### 4.1 下单

**说明**：校验商品存在且 `ACTIVE`、库存充足；扣减 `stock` 并增加 `reserved`，生成订单 `status` 为 `CREATED`。

**路径**：`/api/v1/orders/place`

**请求方法**：POST

**请求体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| items | List\<OrderLineInput> | 否 | 非空数组 |

**OrderLineInput 描述**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| productId | String | 否 | 商品 id |
| quantity | Integer | 否 | 购买数量，须 > 0 |

**响应体（订单对象）**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 订单 id |
| userId | String | 否 | 下单用户 id |
| status | String | 否 | 初始为 `CREATED` |
| items | List\<OrderLine> | 否 | 行项目 |
| amount | BigDecimal | 否 | 订单总金额 |
| restocked | Boolean | 否 | 取消时是否已回补库存 |

**OrderLine 描述**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| productId | String | 否 | 商品 id |
| productName | String | 否 | 商品名称快照 |
| price | BigDecimal | 否 | 单价快照 |
| quantity | Integer | 否 | 数量 |
| lineAmount | BigDecimal | 否 | 行小计 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": "order-uuid",
    "userId": "1",
    "status": "CREATED",
    "items": [
      {
        "productId": "p1001",
        "productName": "机械键盘",
        "price": 399.0,
        "quantity": 1,
        "lineAmount": 399.0
      }
    ],
    "amount": 399.0,
    "restocked": false
  }
}
```

### 4.2 我的订单列表

**说明**：返回当前登录用户的全部订单。

**路径**：`/api/v1/orders`

**请求方法**：GET

**请求体**：无

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| list | List\<Order> | 否 | 当前用户订单 |
| total | Integer | 否 | 数量 |

**Order 描述**（与 4.1「响应体（订单对象）」及 **OrderLine 描述** 一致，此处不重复展开。）

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "list": [
      {
        "id": "order-uuid",
        "userId": "1",
        "status": "CREATED",
        "items": [
          {
            "productId": "p1001",
            "productName": "机械键盘",
            "price": 399.0,
            "quantity": 1,
            "lineAmount": 399.0
          }
        ],
        "amount": 399.0,
        "restocked": false
      }
    ],
    "total": 1
  }
}
```

### 4.3 获取单个订单

**说明**：按订单 id 查询；仅订单所属用户可访问。

**路径**：`/api/v1/orders/{orderId}`

**请求方法**：GET

**请求体**：无

**路径参数**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| orderId | String | 否 | 订单 id |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 订单 id |
| userId | String | 否 | 下单用户 id |
| status | String | 否 | 订单状态 |
| items | List\<OrderLine> | 否 | 行项目，结构见 4.1 **OrderLine 描述** |
| amount | BigDecimal | 否 | 订单总金额 |
| restocked | Boolean | 否 | 取消时是否已回补库存 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": "order-uuid",
    "userId": "1",
    "status": "CREATED",
    "items": [
      {
        "productId": "p1001",
        "productName": "机械键盘",
        "price": 399.0,
        "quantity": 1,
        "lineAmount": 399.0
      }
    ],
    "amount": 399.0,
    "restocked": false
  }
}
```

### 4.4 更新订单状态

**说明**：`status` 为 `CANCELLED` 时，若尚未回补过库存，会按行项目将 `stock`/`reserved` 回补一次，并置 `restocked` 为 `true`。

**路径**：`/api/v1/orders/{orderId}/status`

**请求方法**：PUT

**路径参数**：同 4.3

**请求体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| status | String | 否 | `PAID` / `CANCELLED` / `DONE` |

**响应体**

| 字段名 | 类型 | 是否可为空 | 说明 |
|--------|------|------------|------|
| id | String | 否 | 订单 id |
| userId | String | 否 | 下单用户 id |
| status | String | 否 | 订单状态 |
| items | List\<OrderLine> | 否 | 行项目，结构见 4.1 **OrderLine 描述** |
| amount | BigDecimal | 否 | 订单总金额 |
| restocked | Boolean | 否 | 取消时是否已回补库存 |

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": {
    "id": "order-uuid",
    "userId": "1",
    "status": "PAID",
    "items": [
      {
        "productId": "p1001",
        "productName": "机械键盘",
        "price": 399.0,
        "quantity": 1,
        "lineAmount": 399.0
      }
    ],
    "amount": 399.0,
    "restocked": false
  }
}
```

### 4.5 删除订单

**说明**：仅当订单状态为 `CANCELLED` 或 `DONE` 时可删除。

**路径**：`/api/v1/orders/{orderId}`

**请求方法**：DELETE

**路径参数**：同 4.3

**请求体**：无

**响应体**：成功时 `data` 为 `null`。

**示例**

```json
{
  "code": 200,
  "msg": "success",
  "data": null
}
```
