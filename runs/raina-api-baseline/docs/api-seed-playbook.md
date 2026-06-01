# API 造数手册

## 概述

本手册用于通过 HTTP 接口准备性能测试所需的测试数据。

**目标数据**: 创建 50 条商品数据，用于下单链路测试。

**基础 URL**: http://127.0.0.1:8080

---

## 前置条件

1. 确保被测服务已启动并正常运行
2. 已准备好管理员账号（用户名: admin, 密码: admin123）
3. PowerShell 5.1 或更高版本（Windows）

---

## 造数步骤

### 步骤 1：登录获取 Token

```powershell
$baseUrl = "http://127.0.0.1:8080"
$credentials = @{
    username = "admin"
    password = "admin123"
}

$loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body ($credentials | ConvertTo-Json) -ContentType "application/json"
$token = $loginResponse.data.token
Write-Host "获取 Token 成功: $token"
```

### 步骤 2：创建商品数据

```powershell
# 设置请求头
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

# 商品名称列表
$productNames = @(
    "机械键盘 Pro", "无线鼠标", "游戏耳机", "显示器 27寸", "笔记本电脑",
    "固态硬盘 512G", "内存条 16G", "USB集线器", "网线 Cat6", "HDMI线",
    "无线充电器", "蓝牙音箱", "便携电源", "移动硬盘", "U盘 64G",
    "键盘保护膜", "鼠标垫", "显示器支架", "电脑椅", "办公台灯",
    "电竞鼠标", "机械键盘 RGB", "降噪耳机", "曲面显示器", "轻薄本",
    "固态硬盘 1T", "内存条 32G", "Type-C Hub", "光纤网线", "DP线",
    "磁吸充电器", "智能音箱", "大容量充电宝", "外接硬盘盒", "U盘 128G",
    "键盘清洁套装", "电竞鼠标垫", "显示器增高架", "人体工学椅", "护眼台灯",
    "蓝牙鼠标", "办公键盘", "HiFi耳机", "4K显示器", "游戏本",
    "固态硬盘 2T", "内存条 64G", "扩展坞", "网络交换机", "VGA线"
)

# 创建商品
$csvData = @()
for ($i = 0; $i -lt $productNames.Length; $i++) {
    $product = @{
        name = $productNames[$i]
        price = (Get-Random -Minimum 50 -Maximum 5000) + [Math]::Round((Get-Random), 2)
        status = "ACTIVE"
    }
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/v1/products" -Method Post -Body ($product | ConvertTo-Json) -Headers $headers
        Write-Host "创建商品成功: $($response.data.name) (ID: $($response.data.id))"
        
        # 收集到CSV数据
        $csvRow = [PSCustomObject]@{
            productId = $response.data.id
            productName = $response.data.name
            price = $response.data.price
        }
        $csvData += $csvRow
    }
    catch {
        Write-Host "创建商品失败: $($_.Exception.Message)"
    }
    
    # 添加延迟避免请求过快
    Start-Sleep -Milliseconds 100
}

# 导出到CSV
$csvData | Export-Csv -Path "runs/raina-api-baseline/data/products.csv" -NoTypeInformation -Encoding UTF8
Write-Host "商品数据已导出到: runs/raina-api-baseline/data/products.csv"
```

### 步骤 3：入库操作

```powershell
# 为每个商品入库库存（可选）
foreach ($item in $csvData) {
    $inventory = @{
        productId = $item.productId
        quantity = (Get-Random -Minimum 10 -Maximum 100)
    }
    
    try {
        $response = Invoke-RestMethod -Uri "$baseUrl/api/v1/inventory/inbound" -Method Post -Body ($inventory | ConvertTo-Json) -Headers $headers
        Write-Host "入库成功: $($item.productId) x $($inventory.quantity)"
    }
    catch {
        Write-Host "入库失败: $($_.Exception.Message)"
    }
    
    Start-Sleep -Milliseconds 50
}
```

---

## 一键执行脚本

执行 `data/api-seed.ps1` 即可自动完成所有造数步骤。

---

## 注意事项

1. 确保网络连接正常
2. 服务端无请求频率限制或已调整
3. 执行前确保 `runs/raina-api-baseline/data/` 目录存在
4. CSV 文件使用 UTF-8 编码，无 BOM

---

*文档路径：runs/raina-api-baseline/docs/api-seed-playbook.md*