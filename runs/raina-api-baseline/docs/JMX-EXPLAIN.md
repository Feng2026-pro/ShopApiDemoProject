# JMeter JMX 脚本说明文档

## 1. 测试总览

| 项目 | 内容 |
|------|------|
| 计划ID | raina-api-baseline |
| 目标类型 | baseline（建立性能基准） |
| 基础URL | http://127.0.0.1:8080 |
| 并发线程数 | 50 |
| 爬坡时间 | 30秒 |
| 持续时长 | 3分钟（180秒） |
| JMX文件 | runs/raina-api-baseline/jmx/baseline-test.jmx |
| JTL结果文件 | runs/raina-api-baseline/results/baseline-test.jtl |
| HTML报告目录 | runs/raina-api-baseline/reports/html |

---

## 2. 线程组说明

### 2.1 线程组配置

| 参数 | 值 | 说明 |
|------|------|------|
| 线程数 | 50 | 并发用户数 |
| 加速期 | 30秒 | 30秒内达到50并发 |
| 持续时间 | 180秒 | 稳定运行3分钟 |
| 循环次数 | 无限 | 由调度器控制时长 |
| 同一用户迭代 | 是 | 每线程复用登录状态 |

### 2.2 为何使用单线程组

本次测试为下单链路基准测试，所有请求属于同一业务流程，使用单线程组可以：
- 保证请求顺序（先登录，再下单）
- 简化脚本结构
- 便于统一控制负载参数

---

## 3. 执行链路

### 3.1 链路流程图

```
开始 → HTTP请求默认配置 → HTTP Header Manager → Cookie管理器
    → POST /auth/login (登录获取Token)
    → JSON提取器(提取token, userId)
    → 等待1秒
    → POST /api/v1/orders/place (提交订单)
    → 等待2秒
    → 循环...
```

### 3.2 详细步骤

| 步骤 | 取样器 | 方法 | 路径 | 说明 |
|------|--------|------|------|------|
| 1 | HTTP请求默认配置 | - | - | 设置基础URL、超时等 |
| 2 | HTTP Header Manager | - | - | 设置Content-Type、Accept |
| 3 | Cookie管理器 | - | - | 管理会话Cookie |
| 4 | POST /auth/login | POST | /auth/login | 用户登录 |
| 5 | JSON提取器(Token) | - | - | 从响应提取token |
| 6 | JSON提取器(UserId) | - | - | 从响应提取userId |
| 7 | 等待1秒 | - | - | 思考时间 |
| 8 | POST /api/v1/orders/place | POST | /api/v1/orders/place | 提交订单 |
| 9 | 等待2秒 | - | - | 思考时间 |

---

## 4. 变量与提取器映射

### 4.1 用户定义变量

| 变量名 | 默认值 | 说明 | 消费步骤 |
|--------|--------|------|----------|
| base_url | http://127.0.0.1:8080 | 被测服务地址 | HTTP请求默认配置 |
| username | admin | 登录用户名 | POST /auth/login |
| password | admin123 | 登录密码 | POST /auth/login |
| productId | p1001 | 商品ID | POST /api/v1/orders/place |

### 4.2 动态提取变量

| 变量名 | JSONPath | 来源 | 消费步骤 |
|--------|----------|------|----------|
| token | $.data.token | 登录响应 | 下单请求头 |
| userId | $.data.userId | 登录响应 | 可选使用 |

---

## 5. 鉴权机制

### 5.1 登录流程

1. **请求**：`POST /auth/login`
   - 请求体：`{"username": "${username}", "password": "${password}"}`

2. **响应**：JSON格式
   - 提取 `$.data.token` 保存到变量 `${token}`

### 5.2 Bearer Token使用

下单请求使用Authorization头：
```
Authorization: Bearer ${token}
```

### 5.3 Token失效处理

- 当前脚本假设token在测试期间有效
- 如需处理token过期，可添加条件判断或定期重新登录

---

## 6. 断言配置

### 6.1 登录断言

| 断言类型 | 断言目标 | 匹配规则 | 期望值 |
|----------|----------|----------|--------|
| 响应断言 | ResponseCode | contains | 200 |

### 6.2 下单断言

| 断言类型 | 断言目标 | 匹配规则 | 期望值 |
|----------|----------|----------|--------|
| 响应断言 | ResponseCode | contains | 200 |

---

## 7. 结果产物

### 7.1 JTL文件

**路径**: `runs/raina-api-baseline/results/baseline-test.jtl`

**主要字段**:
- `timestamp`: 时间戳
- `elapsed`: 响应时间(ms)
- `responseCode`: HTTP状态码
- `success`: 是否成功
- `label`: 请求标签
- `bytes`: 响应大小
- `sentBytes`: 请求大小

### 7.2 HTML报告

**路径**: `runs/raina-api-baseline/reports/html/`

**报告内容**:
- 概览统计
- 响应时间分布
- 吞吐量统计
- 错误统计

---

## 8. 执行命令

### 8.1 基本执行

```powershell
jmeter -n -t runs/raina-api-baseline/jmx/baseline-test.jmx ^
  -l runs/raina-api-baseline/results/baseline-test.jtl ^
  -e -o runs/raina-api-baseline/reports/html
```

### 8.2 覆盖参数

```powershell
jmeter -n -t runs/raina-api-baseline/jmx/baseline-test.jmx ^
  -l runs/raina-api-baseline/results/baseline-test.jtl ^
  -e -o runs/raina-api-baseline/reports/html ^
  -Jbase_url=http://your-server:8080 ^
  -Jusername=testuser ^
  -Jpassword=testpass ^
  -JproductId=p1002
```

### 8.3 仅生成JTL（不生成HTML报告）

```powershell
jmeter -n -t runs/raina-api-baseline/jmx/baseline-test.jmx ^
  -l runs/raina-api-baseline/results/baseline-test.jtl
```

---

## 9. 常见问题排查

### 9.1 变量为空

**现象**: `${token}` 为空，导致下单失败

**原因**: 登录请求失败或JSON提取器配置错误

**排查**:
1. 检查登录接口是否正常
2. 验证JSON提取器的JSONPath是否正确
3. 检查响应格式是否符合预期

### 9.2 报告目录已存在

**现象**: 执行命令时报错 "Directory already exists"

**解决**: 删除旧报告目录或使用新目录名

```powershell
Remove-Item -Recurse -Force runs/raina-api-baseline/reports/html
```

### 9.3 CSV数据不匹配

**现象**: 使用CSV数据源时提示列数不匹配

**解决**:
1. 检查CSV文件首行表头数量
2. 检查CSV Data Set Config的variableNames配置

### 9.4 Token提取失败

**现象**: JSON提取器返回默认值 "NOT_FOUND"

**解决**:
1. 确认登录响应包含预期字段
2. 检查JSONPath表达式是否正确
3. 验证响应格式是否为JSON

---

## 10. SLA阈值说明

| 指标 | 目标值 | 说明 |
|------|--------|------|
| P95响应时间 | ≤ 200ms | 95%请求响应时间 |
| P99响应时间 | ≤ 500ms | 99%请求响应时间 |
| 错误率 | ≤ 1% | 整体错误率 |

> **注意**: SLA判定由 `jmeter-perf-result-analyzer` 工具执行

---

*文档路径：runs/raina-api-baseline/docs/JMX-EXPLAIN.md*