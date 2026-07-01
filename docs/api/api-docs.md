# API 接口文档（自动生成）

生成时间：2026-06-03  
项目：RainaApiDemoProject

---

## 认证服务（auth-service）

### POST /auth/login

**接口说明**  
用户登录，获取访问令牌。

**请求体（Request Body）**

Content-Type: `application/json`

| 字段 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| username | string | 是   | 用户名   |
| password | string | 是   | 密码     |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | token | string | 是   | 访问令牌  |
  | userId | string | 是   | 用户 ID   |

- `400 Bad Request`  
  用户名和密码必填

- `401 Unauthorized`  
  用户名或密码错误

---

## 用户服务（user-service）

### GET /api/v1/user

**接口说明**  
获取当前登录用户信息。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | userId | string | 是   | 用户 ID   |
  | username | string | 是   | 用户名    |
  | email | string | 是   | 邮箱地址  |

- `404 Not Found`  
  用户不存在

---

### GET /api/v1/users

**接口说明**  
获取用户列表。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | list | array | 是   | 用户列表  |
  | list[].id | string | 是 | 用户 ID |
  | list[].username | string | 是 | 用户名 |
  | list[].email | string | 是 | 邮箱地址 |
  | total | integer | 是 | 总数      |

---

### POST /api/v1/users

**接口说明**  
创建新用户。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**请求体（Request Body）**

Content-Type: `application/json`

| 字段 | 类型   | 必填 | 说明           |
| ---- | ------ | ---- | -------------- |
| username | string | 是   | 用户名         |
| password | string | 是   | 密码           |
| email | string | 否   | 邮箱地址（默认空） |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | id | string | 是   | 用户 ID   |
  | username | string | 是   | 用户名    |
  | email | string | 是   | 邮箱地址  |

- `400 Bad Request`  
  username 和 password 必填 / 用户名已存在

---

### GET /api/v1/users/{user_id}

**接口说明**  
获取指定用户信息。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| user_id | string | 是   | 用户 ID  |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | id | string | 是   | 用户 ID   |
  | username | string | 是   | 用户名    |
  | email | string | 是   | 邮箱地址  |

- `404 Not Found`  
  用户不存在

---

### PUT /api/v1/users/{user_id}

**接口说明**  
更新用户信息。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| user_id | string | 是   | 用户 ID  |

**请求体（Request Body）**

Content-Type: `application/json`

| 字段 | 类型   | 必填 | 说明           |
| ---- | ------ | ---- | -------------- |
| email | string | 否   | 邮箱地址       |
| password | string | 否   | 新密码         |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | id | string | 是   | 用户 ID   |
  | username | string | 是   | 用户名    |
  | email | string | 是   | 邮箱地址  |

- `404 Not Found`  
  用户不存在

---

### DELETE /api/v1/users/{user_id}

**接口说明**  
删除用户。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| user_id | string | 是   | 用户 ID  |

**响应（Responses）**

- `200 OK`  
  删除成功

- `404 Not Found`  
  用户不存在

---

## 商品服务（product-service）

### GET /api/v1/products

**接口说明**  
获取商品列表。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | list | array | 是   | 商品列表  |
  | list[].id | string | 是 | 商品 ID |
  | list[].name | string | 是 | 商品名称 |
  | list[].price | number | 是 | 价格 |
  | list[].status | string | 是 | 状态（ACTIVE/INACTIVE） |
  | total | integer | 是 | 总数      |

---

### POST /api/v1/products

**接口说明**  
创建新商品。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**请求体（Request Body）**

Content-Type: `application/json`

| 字段 | 类型   | 必填 | 说明                     |
| ---- | ------ | ---- | ------------------------ |
| name | string | 是   | 商品名称                 |
| price | number | 是   | 价格（>= 0）             |
| status | string | 否   | 状态，支持 ACTIVE/INACTIVE（默认 ACTIVE） |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | id | string | 是   | 商品 ID   |
  | name | string | 是   | 商品名称  |
  | price | number | 是   | 价格      |
  | status | string | 是   | 状态      |

- `400 Bad Request`  
  name 和 price 必填 / price 必须是数字 / price 不能小于 0 / status 仅支持 ACTIVE/INACTIVE

---

### GET /api/v1/products/{product_id}

**接口说明**  
获取指定商品信息。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| product_id | string | 是   | 商品 ID  |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | id | string | 是   | 商品 ID   |
  | name | string | 是   | 商品名称  |
  | price | number | 是   | 价格      |
  | status | string | 是   | 状态      |

- `404 Not Found`  
  商品不存在

---

### PUT /api/v1/products/{product_id}

**接口说明**  
更新商品信息。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| product_id | string | 是   | 商品 ID  |

**请求体（Request Body）**

Content-Type: `application/json`

| 字段 | 类型   | 必填 | 说明                     |
| ---- | ------ | ---- | ------------------------ |
| name | string | 否   | 商品名称（不能为空）     |
| price | number | 否   | 价格（>= 0）             |
| status | string | 否   | 状态，支持 ACTIVE/INACTIVE |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | id | string | 是   | 商品 ID   |
  | name | string | 是   | 商品名称  |
  | price | number | 是   | 价格      |
  | status | string | 是   | 状态      |

- `400 Bad Request`  
  name 不能为空 / price 必须是数字 / price 不能小于 0 / status 仅支持 ACTIVE/INACTIVE

- `404 Not Found`  
  商品不存在

---

### DELETE /api/v1/products/{product_id}

**接口说明**  
删除商品。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| product_id | string | 是   | 商品 ID  |

**响应（Responses）**

- `200 OK`  
  删除成功

- `400 Bad Request`  
  存在库存，不能删除商品

- `404 Not Found`  
  商品不存在

---

## 库存服务（inventory-service）

### GET /api/v1/inventory/{product_id}

**接口说明**  
获取商品库存信息。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| product_id | string | 是   | 商品 ID  |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | productId | string | 是   | 商品 ID   |
  | stock | integer | 是 | 库存数量 |
  | reserved | integer | 是 | 已预留数量 |

- `404 Not Found`  
  商品不存在

---

### POST /api/v1/inventory/inbound

**接口说明**  
库存入库。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**请求体（Request Body）**

Content-Type: `application/json`

| 字段 | 类型   | 必填 | 说明               |
| ---- | ------ | ---- | ------------------ |
| productId | string | 是   | 商品 ID            |
| quantity | integer | 是 | 入库数量（> 0）    |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | productId | string | 是   | 商品 ID   |
  | stock | integer | 是 | 库存数量 |
  | reserved | integer | 是 | 已预留数量 |

- `400 Bad Request`  
  productId 和 quantity 必填 / quantity 必须是整数 / quantity 必须大于 0

- `404 Not Found`  
  商品不存在

---

### POST /api/v1/inventory/adjust

**接口说明**  
库存调整（可正可负）。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**请求体（Request Body）**

Content-Type: `application/json`

| 字段 | 类型   | 必填 | 说明               |
| ---- | ------ | ---- | ------------------ |
| productId | string | 是   | 商品 ID            |
| delta | integer | 是 | 调整量（不能为 0） |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | productId | string | 是   | 商品 ID   |
  | stock | integer | 是 | 库存数量 |
  | reserved | integer | 是 | 已预留数量 |

- `400 Bad Request`  
  productId 和 delta 必填 / delta 必须是整数 / delta 不能为 0 / 库存不足，无法扣减

- `404 Not Found`  
  商品不存在

---

## 订单服务（order-service）

### POST /api/v1/orders/place

**接口说明**  
下单。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**请求体（Request Body）**

Content-Type: `application/json`

| 字段 | 类型   | 必填 | 说明               |
| ---- | ------ | ---- | ------------------ |
| items | array | 是   | 订单项列表（非空） |
| items[].productId | string | 是 | 商品 ID |
| items[].quantity | integer | 是 | 数量（> 0） |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | id | string | 是   | 订单 ID   |
  | userId | string | 是   | 用户 ID   |
  | status | string | 是   | 状态（CREATED） |
  | items | array | 是 | 订单项 |
  | items[].productId | string | 是 | 商品 ID |
  | items[].productName | string | 是 | 商品名称 |
  | items[].price | number | 是 | 单价 |
  | items[].quantity | integer | 是 | 数量 |
  | items[].lineAmount | number | 是 | 小计 |
  | amount | number | 是   | 订单总额  |
  | restocked | boolean | 是 | 是否已补货 |

- `400 Bad Request`  
  items 必填且必须是非空数组 / items[i] 必须是对象 / items[i] 的 productId 和 quantity 必填 / items[i] 的 quantity 必须是整数 / items[i] 的 quantity 必须大于 0 / 商品不可下单 / 库存不足

- `404 Not Found`  
  商品不存在

---

### GET /api/v1/orders

**接口说明**  
获取当前用户订单列表。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | list | array | 是   | 订单列表  |
  | list[].id | string | 是 | 订单 ID |
  | list[].userId | string | 是 | 用户 ID |
  | list[].status | string | 是 | 状态 |
  | list[].items | array | 是 | 订单项 |
  | list[].amount | number | 是 | 订单总额 |
  | list[].restocked | boolean | 是 | 是否已补货 |
  | total | integer | 是 | 总数      |

---

### GET /api/v1/orders/{order_id}

**接口说明**  
获取指定订单详情。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| order_id | string | 是   | 订单 ID  |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | id | string | 是   | 订单 ID   |
  | userId | string | 是   | 用户 ID   |
  | status | string | 是   | 状态      |
  | items | array | 是 | 订单项 |
  | items[].productId | string | 是 | 商品 ID |
  | items[].productName | string | 是 | 商品名称 |
  | items[].price | number | 是 | 单价 |
  | items[].quantity | integer | 是 | 数量 |
  | items[].lineAmount | number | 是 | 小计 |
  | amount | number | 是   | 订单总额  |
  | restocked | boolean | 是 | 是否已补货 |

- `401 Unauthorized`  
  无权访问该订单

- `404 Not Found`  
  订单不存在

---

### PUT /api/v1/orders/{order_id}/status

**接口说明**  
更新订单状态。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| order_id | string | 是   | 订单 ID  |

**请求体（Request Body）**

Content-Type: `application/json`

| 字段 | 类型   | 必填 | 说明                     |
| ---- | ------ | ---- | ------------------------ |
| status | string | 是   | 新状态，支持 PAID/CANCELLED/DONE |

**响应（Responses）**

- `200 OK`  
  Content-Type: `application/json`

  | 字段 | 类型   | 必填 | 说明      |
  | ---- | ------ | ---- | --------- |
  | id | string | 是   | 订单 ID   |
  | userId | string | 是   | 用户 ID   |
  | status | string | 是   | 状态      |
  | items | array | 是 | 订单项 |
  | amount | number | 是   | 订单总额  |
  | restocked | boolean | 是 | 是否已补货 |

- `400 Bad Request`  
  status 仅支持 PAID/CANCELLED/DONE

- `401 Unauthorized`  
  无权操作该订单

- `404 Not Found`  
  订单不存在

---

### DELETE /api/v1/orders/{order_id}

**接口说明**  
删除订单。

**认证要求**  
需要携带 `Authorization: Bearer <token>` 请求头。

**路径参数**

| 名称 | 类型   | 必填 | 说明     |
| ---- | ------ | ---- | -------- |
| order_id | string | 是   | 订单 ID  |

**响应（Responses）**

- `200 OK`  
  删除成功

- `400 Bad Request`  
  仅 CANCELLED 或 DONE 状态可删除

- `401 Unauthorized`  
  无权操作该订单

- `404 Not Found`  
  订单不存在

---

## 通用认证说明

所有 `/api/v1/*` 接口均需要认证，请求头格式：

```
Authorization: Bearer <token>
```

其中 `<token>` 为通过 `POST /auth/login` 获取的访问令牌。

---

## 响应格式说明

所有接口响应统一格式：

```json
{
  "code": 200,
  "message": "success",
  "data": { ... },
  "timestamp": 1717382400000
}
```

| 字段 | 类型   | 说明         |
| ---- | ------ | ------------ |
| code | integer | HTTP 状态码  |
| message | string | 响应消息     |
| data | any | 响应数据     |
| timestamp | long | 时间戳       |
