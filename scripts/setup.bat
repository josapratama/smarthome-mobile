@echo off
echo Setting up Smart Home Mobile App...

where bun >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Bun is not installed. Please install it first:
    echo   https://bun.sh/
    exit /b 1
)

where java >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Java is not installed. Please install JDK 11 or higher.
    exit /b 1
)

if "%ANDROID_HOME%"=="" (
    echo ANDROID_HOME is not set. Please set it to your Android SDK path.
    echo Example: set ANDROID_HOME=C:\Users\YourName\AppData\Local\Android\Sdk
)

echo Installing dependencies...
call bun install

echo Creating .env file...
if not exist .env (
    copy .env.example .env
    echo .env file created. Please update API_BASE_URL if needed.
) else (
    echo .env file already exists.
)

echo Creating debug keystore...
if not exist android\app\debug.keystore (
    cd android\app
    keytool -genkey -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
    cd ..\..
    echo Debug keystore created.
) else (
    echo Debug keystore already exists.
)

echo.
echo Setup complete!
echo.
echo Next steps:
echo 1. Make sure the backend server is running on port 3000
echo 2. Start an Android emulator or connect a physical device
echo 3. Run: bun start
echo 4. In another terminal, run: bun android
echo.
echo Default credentials:
echo   Admin: admin / admin123
echo   User: user / user123

pause
