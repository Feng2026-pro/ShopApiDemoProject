# JMeter 性能测试计划

## 1. 基本信息

| 项目 | 内容 |
|------|------|
| 计划ID | raina-api-baseline |
| 执行工具 | JMeter |
| 目标类型 | baseline（建立性能基准） |
| 文档版本 | v1.0 |
| 创建日期 | 2026-06-01 |

---

## 2. 测试环境

| 参数 | 值 |
|------|------|
| 基础 URL | http://127.0.0.1:8080 |
| 协议 | HTTP |
| 超时时间 | 30秒 |

---

## 3. 负载配置

| 参数 | 值 |
|------|------|
| 并发用户数 | 50 |
| 持续时长 | 3分钟 |
| 爬坡时间 | 30秒 |
| 思考时间 | 1秒 |

---

## 4. SLA 指标

| 指标类型 | 指标名称 | 目标值 |
|----------|----------|--------|
| 响应时间 | P95 | ≤ 200ms |
| 响应时间 | P99 | ≤ 500ms |
| 可用性 | 错误率 | ≤ 1% |

---

## 5. 测试场景

### 5.1 场景概览

| 场景名称 | 描述 | 优先级 |
|----------|------|--------|
| baseline-test | 下单链路基准测试 | P0 |

### 5.2 场景流程

**baseline-test 场景：**

| 步骤 | 接口 | 方法 | 描述 |
|------|------|------|------|
| 1 | /auth/login | POST | 用户登录，获取 token |
| 2 | /api/v1/orders/place | POST | 提交订单 |

### 5.3 接口详细配置

#### 5.3.1 用户登录
- **路径**: `POST /auth/login`
- **请求体**: `{"username": "${username}", "password": "${password}"}`
- **响应提取**:
  - `token`: `$.data.token`
  - `userId`: `$.data.userId`

#### 5.3.2 提交订单
- **路径**: `POST /api/v1/orders/place`
- **请求头**: `Authorization: Bearer ${token}`
- **请求体**: `{"items": [{"productId": "${productId}", "quantity": 1}]}`
- **思考时间**: 2秒

---

## 6. 鉴权配置

| 参数 | 值 |
|------|------|
| 类型 | Bearer Token |
| 登录接口 | /auth/login |
| 用户名 | admin |
| 密码 | admin123 |

---

## 7. 测试数据

### 7.1 用户数据

| 序号 | 用户名 | 密码 |
|------|--------|------|
| 1 | admin | admin123 |

### 7.2 商品数据（待准备）

| 序号 | 商品ID |
|------|--------|
| 1 | p1001 |
| 2 | p1002 |
| 3 | p1003 |

**注意**: 需提前确保这些商品已存在且有足够库存。

---

## 8. 执行配置

| 参数 | 值 |
|------|------|
| 运行模式 | 非 GUI 模式 |
| JMX 文件路径 | runs/raina-api-baseline/jmx/baseline-test.jmx |
| JTL 结果文件 | runs/raina-api-baseline/results/baseline-test.jtl |
| HTML 报告目录 | runs/raina-api-baseline/reports/html |

---

## 9. 验收标准

### 9.1 通过条件
- 下单链路接口 P95 响应时间 ≤ 200ms
- 下单链路接口 P99 响应时间 ≤ 500ms
- 整体错误率 ≤ 1%

### 9.2 失败条件
- 下单链路接口 P95 > 200ms
- 下单链路接口 P99 > 500ms
- 整体错误率 > 1%

---

## 10. 风险清单

| 风险 | 影响 | 建议 |
|------|------|------|
| 测试数据不足 | 影响测试真实性 | 提前准备充足测试数据 |
| 环境差异 | 线上线下环境不一致 | 尽量保持测试环境与生产环境一致 |
| 网络波动 | 影响响应时间准确性 | 在稳定网络环境下执行 |

---

## 11. 文件清单

| 文件路径 | 描述 |
|----------|------|
| runs/raina-api-baseline/data/performance-plan.yaml | 结构化性能测试计划 |
| runs/raina-api-baseline/docs/performance-plan.md | 可读版性能计划文档 |
| runs/raina-api-baseline/jmx/baseline-test.jmx | JMeter 测试脚本（待生成） |
| runs/raina-api-baseline/results/baseline-test.jtl | 测试结果文件（执行后生成） |
| runs/raina-api-baseline/reports/html/ | HTML 报告目录（执行后生成） |

---

## 12. 下一步

1. ✅ 需求澄清已完成
2. ✅ 性能计划已生成
3. ⬜ 准备测试数据（商品、库存）
4. ⬜ 生成 JMeter JMX 脚本
5. ⬜ 执行性能测试
6. ⬜ 分析测试结果

---

*文档路径：runs/raina-api-baseline/docs/performance-plan.md*