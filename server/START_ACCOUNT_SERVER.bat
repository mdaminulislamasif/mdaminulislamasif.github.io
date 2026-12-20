@echo off
chcp 65001 >nul
title OmniWork Dedicated Account & Hold Server (SQLite3 on :8090)
"C:\Users\ASIF\AppData\Local\Programs\Python\Python312\python.exe" "%~dp0omniwork_account_server.py"
pause
