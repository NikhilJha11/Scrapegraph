@echo off
setlocal

set "ROOT_DIR=%~dp0"
set "BACKEND_DIR=%ROOT_DIR%backend"
set "FRONTEND_DIR=%ROOT_DIR%frontend"
set "VENV_DIR=%BACKEND_DIR%\.venv"

echo Starting ScrapeGraphAI UI...

if not exist "%VENV_DIR%\Scripts\python.exe" (
  python -m venv "%VENV_DIR%"
)

call "%VENV_DIR%\Scripts\activate.bat"
python -m pip install --upgrade pip
pip install -r "%BACKEND_DIR%\requirements.txt"
python -m playwright install chromium

start "ScrapeGraphAI Backend" cmd /c "cd /d ""%BACKEND_DIR%"" && call ""%VENV_DIR%\Scripts\activate.bat"" && uvicorn main:app --reload --port 8000"

cd /d "%FRONTEND_DIR%"
npm install

echo.
echo App running at: http://localhost:5173
echo Backend API at: http://localhost:8000
echo.

npm run dev
