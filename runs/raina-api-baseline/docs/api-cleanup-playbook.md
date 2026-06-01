# API 数据清理手册

## 概述

本手册用于清理通过 API 创建的测试数据。

**注意**: 清理操作不可逆，请谨慎执行！

---

## 清理步骤

### 步骤 1：登录获取 Token

```powershell
$baseUrl = "http://127.0.0.1:8080"
$credentials = @{
    username = "admin"
    password = "admin123"
}

$loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body ($credentials | ConvertTo-Json) -ContentType "application/json"
$token = $loginResponse.data.token
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}
```

### 步骤 2：获取所有商品列表

```powershell
$productsResponse = Invoke-RestMethod -Uri "$baseUrl/api/v1/products" -Method Get -Headers $headers
$products = $productsResponse.data.list
Write-Host "获取到 $($products.Length) 条商品"
```

### 步骤 3：删除商品

**注意**: 只有库存为 0 的商品才能被删除。

```powershell
$deletedCount = 0
$failedCount = 0

foreach ($product in $products) {
    try {
        Invoke-RestMethod -Uri "$baseUrl/api/v1/products/$($product.id)" -Method Delete -Headers $headers
        Write-Host "删除成功: $($product.name)"
        $deletedCount++
    }
    catch {
        Write-Host "删除失败: $($product.name) - $($_.Exception.Message)"
        $failedCount++
    }
    Start-Sleep -Milliseconds 50
}

Write-Host "删除完成: 成功 $deletedCount 条, 失败 $failedCount 条"
```

---

## 清理注意事项

1. **库存限制**: 商品必须库存为 0 才能删除
2. **订单关联**: 若有订单关联该商品，可能无法删除
3. **权限要求**: 需要管理员权限才能删除商品
4. **数据备份**: 执行前建议确认数据不再需要

---

*文档路径：runs/raina-api-baseline/docs/api-cleanup-playbook.md*