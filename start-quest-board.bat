@echo off
chcp 65001 >nul
title Genshin Impact Task Board (Teyvat Quest Log)
cd /d "%~dp0"
echo =========================================================
echo   ✦ กำลังเปิดเซิร์ฟเวอร์ กระดานภารกิจ Genshin Impact ✦
echo   พร้อมสร้างลิงก์ออนไลน์สำหรับเปิดบนโทรศัพท์มือถือ...
echo =========================================================
start "" "http://localhost:3077"
node server.js
pause
