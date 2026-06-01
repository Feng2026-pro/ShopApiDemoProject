# JMeter 性能测试数据准备脚本
# 用途：通过 API 创建商品数据并导出到 CSV
# 执行方式：powershell -ExecutionPolicy Bypass -File api-seed.ps1

param(
    [string]$baseUrl = "http://127.0.0.1:11011",
    [string]$username = "admin",
    [string]$password = "admin123",
    [int]$count = 50
)

Write-Host "=========================================="
Write-Host "API 造数脚本 - Raina API Performance Test"
Write-Host "=========================================="
Write-Host "基础URL: $baseUrl"
Write-Host "目标数量: $count"
Write-Host ""

# 创建输出目录
$outputDir = "runs/raina-api-baseline/data"
if (-not (Test-Path $outputDir)) {
    New-Item -ItemType Directory -Path $outputDir | Out-Null
    Write-Host "创建目录: $outputDir"
}

try {
    # 步骤1: 登录获取Token
    Write-Host "Step 1/3: 登录获取Token..."
    $credentials = @{
        username = $username
        password = $password
    }
    
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body ($credentials | ConvertTo-Json) -ContentType "application/json"
    $token = $loginResponse.data.token
    Write-Host "登录成功! Token获取完成"
    
    # 设置请求头
    $headers = @{
        "Authorization" = "Bearer $token"
        "Content-Type" = "application/json"
    }
    
    # 步骤2: 创建商品
    Write-Host ""
    Write-Host "Step 2/3: 创建商品数据..."
    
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
    
    $csvData = @()
    $successCount = 0
    
    for ($i = 0; $i -lt $count; $i++) {
        $nameIndex = $i % $productNames.Length
        $product = @{
            name = $productNames[$nameIndex] + " " + ($i + 1)
            price = [Math]::Round((Get-Random -Minimum 50 -Maximum 5000) + (Get-Random), 2)
            status = "ACTIVE"
        }
        
        try {
            $response = Invoke-RestMethod -Uri "$baseUrl/api/v1/products" -Method Post -Body ($product | ConvertTo-Json) -Headers $headers
            
            $csvRow = [PSCustomObject]@{
                productId = $response.data.id
                productName = $response.data.name
                price = $response.data.price
            }
            $csvData += $csvRow
            
            $successCount++
            Write-Host "[$successCount/$count] 创建成功: $($response.data.name)"
        }
        catch {
            Write-Host "[$($i+1)/$count] 创建失败: $($_.Exception.Message)"
        }
        
        Start-Sleep -Milliseconds 80
    }
    
    # 步骤3: 导出CSV
    Write-Host ""
    Write-Host "Step 3/3: 导出CSV文件..."
    $csvPath = "$outputDir/products.csv"
    $csvData | Export-Csv -Path $csvPath -NoTypeInformation -Encoding UTF8
    Write-Host "CSV文件已导出: $csvPath"
    Write-Host "共创建 $successCount 条商品数据"
    
    # 步骤4: 入库操作
    Write-Host ""
    Write-Host "Step 4/4: 执行入库操作..."
    $inventorySuccess = 0
    
    foreach ($item in $csvData) {
        $inventory = @{
            productId = $item.productId
            quantity = (Get-Random -Minimum 10 -Maximum 100)
        }
        
        try {
            Invoke-RestMethod -Uri "$baseUrl/api/v1/inventory/inbound" -Method Post -Body ($inventory | ConvertTo-Json) -Headers $headers
            $inventorySuccess++
        }
        catch {
            Write-Host "入库失败: $($item.productId) - $($_.Exception.Message)"
        }
        
        Start-Sleep -Milliseconds 50
    }
    
    Write-Host "入库完成: $inventorySuccess / $successCount"
    
}
catch {
    Write-Host "脚本执行失败: $($_.Exception.Message)"
    exit 1
}

Write-Host ""
Write-Host "=========================================="
Write-Host "造数完成!"
Write-Host "=========================================="