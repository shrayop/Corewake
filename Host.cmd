@echo off
cd /d "%~dp0"
if not exist node_modules\ws\package.json call npm ci
if errorlevel 1 goto done
node build.js
if errorlevel 1 goto done
start "" /b node -e "const ip=Object.values(require('node:os').networkInterfaces()).flat().find(x=>x.family==='IPv4'&&!x.internal);if(ip)setTimeout(()=>require('child_process').execFile('rundll32.exe',['url.dll,FileProtocolHandler','http://'+ip.address+':'+(Number(process.env.PORT)||4173)+'/']),1400)"
node server/server.js --lan
:done
pause
