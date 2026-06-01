@echo off
chcp 65001 > nul
echo ========================================
echo   Raina API 项目 - 一键启动
echo ========================================
echo.

cd /d "%~dp0"

echo [1/3] 启动后端服务 (Flask) ...
start "RainaAPI-Backend" cmd /k "python app.py"

echo 等待后端启动...
timeout /t 3 /nobreak > nul

echo [2/3] 启动前端服务 (Vite) ...
cd frontend
start "RainaAPI-Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo   启动完成！
echo   后端: http://127.0.0.1:11011
echo   前端: http://localhost:5173 (请查看前端窗口)
echo ========================================
echo.
echo 按任意键退出此窗口...
pause > nul