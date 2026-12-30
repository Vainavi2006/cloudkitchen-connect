@echo off
cd /d "%~dp0"
echo Create your private administrator account. No default password is set.
powershell -NoProfile -Command "$env:ADMIN_EMAIL=Read-Host 'Administrator email'; $secret=Read-Host 'Password (at least 12 characters)' -AsSecureString; $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret); try { $env:ADMIN_PASSWORD=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr); npm.cmd run admin } finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr); Remove-Item Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue; Remove-Item Env:ADMIN_EMAIL -ErrorAction SilentlyContinue }"
pause
