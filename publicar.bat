@echo off
rem Sube los cambios a GitHub; GitHub genera y publica la app automaticamente.
cd /d "%~dp0"
git add -A
git commit -m "Actualizar app"
git push
