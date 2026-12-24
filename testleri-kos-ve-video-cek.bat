@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js kurulu degil: https://nodejs.org & pause & exit /b 1)
echo [1/3] Paketler kuruluyor...
call npm install || (pause & exit /b 1)
echo [2/3] 15 test kosuyor...
call npm run test:e2e || (echo Testlerde hata var, yukariya bak. & pause & exit /b 1)
echo [3/3] Demo videosu cekiliyor...
call npm run demo || (pause & exit /b 1)
start "" "cypress\videos"
pause
