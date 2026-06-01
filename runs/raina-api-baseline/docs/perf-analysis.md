# Raina API 性能测试分析报告

## 测试概览

| 项目 | 值 |
|------|------|
| 测试计划 | raina-api-baseline |
| 测试类型 | 基准测试 (Baseline) |
| 测试日期 | 2026-06-01 |
| 测试工具 | JMeter 5.6.3 |
| 测试时长 | 3 分钟 (180 秒) |
| 并发用户 | 50 |
| 爬坡时间 | 30 秒 |
| 目标服务 | http://127.0.0.1:11011 |

---

## SLA 达标判定

### ✅ 测试通过 (PASS)

| SLA 指标 | 目标值 | 实际值 | 达标状态 |
|----------|--------|--------|----------|
| P95 响应时间 | ≤ 200ms | 22ms | ✅ 达标 (优于目标 89%) |
| P99 响应时间 | ≤ 500ms | 35ms | ✅ 达标 (优于目标 93%) |
| 错误率 | ≤ 1% | 0% | ✅ 达标 (优于目标 100%) |

---

## 接口详细分析

### 1. Login (POST /auth/login)

| 指标 | 值 |
|------|------|
| 样本数 | 1370 |
| 错误数 | 0 |
| 错误率 | 0% |
| 平均响应时间 | 6.7ms |
| 中位数 | 6ms |
| P90 | 11ms |
| P95 | 13ms ✅ |
| P99 | 18.29ms ✅ |
| 最小值 | 2ms |
| 最大值 | 172ms |
| 吞吐量 | 7.75 req/s |

**判定**: ✅ 完全达标，响应时间极快

---

### 2. Place Order (POST /api/v1/orders/place)

| 指标 | 值 |
|------|------|
| 样本数 | 1345 |
| 错误数 | 0 |
| 错误率 | 0% |
| 平均响应时间 | 12.72ms |
| 中位数 | 12ms |
| P90 | 18ms |
| P95 | 22ms ✅ |
| P99 | 35ms ✅ |
| 最小值 | 6ms |
| 最大值 | 192ms |
| 吞吐量 | 7.82 req/s |

**判定**: ✅ 完全达标，响应时间远优于 SLA

---

## 整体性能指标

| 指标 | 值 |
|------|------|
| 总样本数 | 2715 |
| 总错误数 | 0 |
| 整体错误率 | 0% |
| 平均响应时间 | 9.68ms |
| P90 | 16ms |
| P95 | 19ms |
| P99 | 30ms |
| 整体吞吐量 | 15.36 req/s |
| 接收带宽 | 7.91 KB/s |
| 发送带宽 | 3.80 KB/s |

---

## 瓶颈分析

### 潜在瓶颈

**无明显瓶颈**

- 最慢接口为 Place Order (平均 12.72ms)，但仍远优于 SLA
- 最大延迟 192ms 出现于爬坡阶段，属于正常波动
- 系统在 50 并发下表现稳定，无性能衰减迹象

### 性能特征

1. **响应时间分布**: 集中在 6-22ms 区间，分布紧凑
2. **吞吐量稳定**: 维持在 15 req/s 左右，无明显下降
3. **错误率**: 全程 0%，系统稳定性极高

---

## 测试数据准备

测试前通过 API 入库接口补充了库存数据：

- 产品 ID: p1001
- 入库数量: 10,000
- 确保下单接口不会因库存不足返回 400 错误

---

## 结论与建议

### 结论

**✅ 测试通过**

Raina API 在 50 并发用户、3 分钟持续负载下表现优异：
- 所有 SLA 指标均达标
- 响应时间远优于预期 (P95 实际 22ms vs 目标 200ms)
- 错误率 0%，系统稳定可靠

### 建议

1. **下一步测试**: 可进行压力测试 (Stress Test)，逐步增加并发至 100/200/500，寻找系统 breaking point
2. **监控集成**: 建议结合 APM 工具 (如 Prometheus + Grafana) 观察资源使用情况
3. **数据多样性**: 后续测试可使用多产品 ID (p1001-p1010) 验证不同场景

---

## 测试产物

| 文件 | 路径 |
|------|------|
| JTL 结果 | runs/raina-api-baseline/results/baseline-test.jtl |
| HTML 报告 | runs/raina-api-baseline/reports/html/index.html |
| 归一化结果 | runs/raina-api-baseline/ai/perf-results.json |
| 本报告 | runs/raina-api-baseline/docs/perf-analysis.md |
| JMX 脚本 | runs/raina-api-baseline/jmx/baseline-test.jmx |
| 测试计划 | runs/raina-api-baseline/data/performance-plan.yaml |

---

## 附录：测试执行命令

```powershell
# 执行测试
jmeter -n -t runs/raina-api-baseline/jmx/baseline-test.jmx -l runs/raina-api-baseline/results/baseline-test.jtl

# 生成 HTML 报告
jmeter -g runs/raina-api-baseline/results/baseline-test.jtl -o runs/raina-api-baseline/reports/html
```

---

*报告生成时间: 2026-06-01*
*分析工具: jmeter-perf-result-analyzer*