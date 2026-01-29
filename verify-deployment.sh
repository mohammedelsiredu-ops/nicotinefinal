#!/bin/bash

# ========================================
# NICOTINE Clinic - Deployment Verification
# ========================================

echo "🏥 NICOTINE Clinic - Deployment Verification"
echo "=============================================="
echo ""

# Check if URL is provided
if [ -z "$1" ]; then
    echo "Usage: ./verify-deployment.sh <YOUR_APP_URL>"
    echo "Example: ./verify-deployment.sh https://nicotine-clinic.onrender.com"
    exit 1
fi

APP_URL=$1

echo "Testing deployment at: $APP_URL"
echo ""

# Test 1: Health Check
echo "Test 1: Health Check Endpoint"
echo "------------------------------"
HEALTH_RESPONSE=$(curl -s -w "\n%{http_code}" "$APP_URL/health")
HTTP_CODE=$(echo "$HEALTH_RESPONSE" | tail -n1)
RESPONSE_BODY=$(echo "$HEALTH_RESPONSE" | head -n-1)

if [ "$HTTP_CODE" = "200" ]; then
    echo "✅ Health check passed (HTTP 200)"
    echo "Response: $RESPONSE_BODY"
else
    echo "❌ Health check failed (HTTP $HTTP_CODE)"
    echo "Response: $RESPONSE_BODY"
fi
echo ""

# Test 2: Home Page
echo "Test 2: Home Page Accessibility"
echo "--------------------------------"
HOME_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$APP_URL/")

if [ "$HOME_CODE" = "200" ]; then
    echo "✅ Home page accessible (HTTP 200)"
else
    echo "❌ Home page not accessible (HTTP $HOME_CODE)"
fi
echo ""

# Test 3: Login Endpoint
echo "Test 3: Login API Endpoint"
echo "-------------------------"
LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "$APP_URL/api/login" \
    -H "Content-Type: application/json" \
    -d '{"username":"admin","password":"admin123"}')

LOGIN_CODE=$(echo "$LOGIN_RESPONSE" | tail -n1)
LOGIN_BODY=$(echo "$LOGIN_RESPONSE" | head -n-1)

if [ "$LOGIN_CODE" = "200" ]; then
    echo "✅ Login endpoint working (HTTP 200)"
    echo "Response: $LOGIN_BODY"
else
    echo "⚠️  Login endpoint response (HTTP $LOGIN_CODE)"
    echo "Response: $LOGIN_BODY"
fi
echo ""

# Test 4: Static Assets
echo "Test 4: Static Assets"
echo "--------------------"
CSS_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$APP_URL/styles.css")
JS_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$APP_URL/app.js")

if [ "$CSS_CODE" = "200" ]; then
    echo "✅ CSS file accessible (HTTP 200)"
else
    echo "❌ CSS file not accessible (HTTP $CSS_CODE)"
fi

if [ "$JS_CODE" = "200" ]; then
    echo "✅ JavaScript file accessible (HTTP 200)"
else
    echo "❌ JavaScript file not accessible (HTTP $JS_CODE)"
fi
echo ""

# Summary
echo "=============================================="
echo "Verification Complete!"
echo "=============================================="
echo ""

if [ "$HTTP_CODE" = "200" ] && [ "$HOME_CODE" = "200" ] && [ "$LOGIN_CODE" = "200" ]; then
    echo "✅ All critical tests passed!"
    echo ""
    echo "🎉 Your NICOTINE Clinic is ready!"
    echo ""
    echo "Access your application at: $APP_URL"
    echo ""
    echo "Default credentials:"
    echo "  Admin: admin / admin123"
    echo "  Doctor: doctor / 123"
    echo ""
    echo "⚠️  IMPORTANT: Change all default passwords!"
else
    echo "⚠️  Some tests failed. Please check the errors above."
    echo ""
    echo "Common issues:"
    echo "  - Server is still starting (wait 1-2 minutes)"
    echo "  - Environment variables not set correctly"
    echo "  - Build failed (check Render logs)"
fi

echo ""
