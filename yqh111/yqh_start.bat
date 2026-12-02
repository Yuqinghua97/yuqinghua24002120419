@echo off
rem 姓名：于清华 | 学号：24002120419 | 时间：2026-11-20 | 大模型：DeepSeek-V4.1-Flash
rem 一键启动后端服务（端口 8419）
chcp 936 >nul
title 极简艺术画廊 - 后端服务

cd /d "%~dp0backend"

if not exist "node_modules" (
  echo 未检测到依赖，正在安装...
  call npm install
)

echo.
echo 正在启动服务：http://localhost:8419
echo 关闭此窗口即可停止服务。
echo.
node server.js

pause
