#!/bin/bash

echo "🚀 Setting up Smart Home Mobile App..."

# Check if bun is installed
if ! command -v bun &> /dev/null; then
    echo "❌ Bun is not installed. Please install it first:"
    echo "   curl -fsSL https://bun.sh/install | bash"
    exit 1
fi

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo "❌ Java is not installed. Please install JDK 11 or higher."
    exit 1
fi

# Check if ANDROID_HOME is set
if [ -z "$ANDROID_HOME" ]; then
    echo "⚠️  ANDROID_HOME is not set. Please set it to your Android SDK path."
    echo "   Example: export ANDROID_HOME=\$HOME/Android/Sdk"
fi

echo "📦 Installing dependencies..."
bun install

echo "📝 Creating .env file..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ .env file created. Please update API_BASE_URL if needed."
else
    echo "ℹ️  .env file already exists."
fi

echo "🔑 Creating debug keystore..."
if [ ! -f android/app/debug.keystore ]; then
    cd android/app
    keytool -genkey -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Android Debug,O=Android,C=US"
    cd ../..
    echo "✅ Debug keystore created."
else
    echo "ℹ️  Debug keystore already exists."
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Make sure the backend server is running on port 3000"
echo "2. Start an Android emulator or connect a physical device"
echo "3. Run: bun start"
echo "4. In another terminal, run: bun android"
echo ""
echo "Default credentials:"
echo "  Admin: admin / admin123"
echo "  User: user / user123"
