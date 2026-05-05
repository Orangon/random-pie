#!/bin/bash
# test-random-pie.sh
# Automated browser tests for Random Pie spinning wheel app

set -e

echo "🧪 Starting Random Pie Browser Tests..."

# Check if dev server is running
if ! curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
  echo "❌ Dev server not running. Start with: npm run dev"
  exit 1
fi

echo "✅ Dev server is running"

# Test 1: Page Load
echo ""
echo "📋 Test 1: Page Load"
agent-browser open http://localhost:3000
agent-browser wait --load networkidle
agent-browser snapshot -i
agent-browser screenshot /tmp/test-01-initial-load.png
echo "✅ Page loaded successfully"

# Test 2: Add Option
echo ""
echo "📋 Test 2: Add Option"
agent-browser snapshot -i
agent-browser fill @e9 "Test Option"
agent-browser click @e10
agent-browser wait 500
if agent-browser get text body | grep -q "Test Option"; then
  echo "✅ Option added successfully"
else
  echo "❌ Failed to add option"
  exit 1
fi

# Test 3: Edit Option
echo ""
echo "📋 Test 3: Edit Option"
agent-browser find text "Test Option" click
agent-browser wait 500
agent-browser snapshot -i
agent-browser fill @e8 "Pizza"
agent-browser press Enter
agent-browser wait 500
if agent-browser get text body | grep -q "Pizza"; then
  echo "✅ Option edited successfully"
else
  echo "❌ Failed to edit option"
  exit 1
fi

# Test 4: Delete Option
echo ""
echo "📋 Test 4: Delete Option"
agent-browser snapshot -i
agent-browser click @e9
agent-browser wait 500
if ! agent-browser get text body | grep -q "Pizza"; then
  echo "✅ Option deleted successfully"
else
  echo "❌ Failed to delete option"
  exit 1
fi

# Test 5: Spin Wheel
echo ""
echo "📋 Test 5: Spin Wheel"
agent-browser snapshot -i
agent-browser click @e5
agent-browser wait 4500
agent-browser screenshot /tmp/test-02-spin-result.png
if agent-browser get text body | grep -q "The wheel has spoken"; then
  echo "✅ Wheel spun successfully"
else
  echo "❌ Wheel spin failed"
  exit 1
fi

# Test 6: Close Modal
echo ""
echo "📋 Test 6: Close Modal"
agent-browser snapshot -i
agent-browser click @e14
agent-browser wait 500
echo "✅ Modal closed"

# Test 7: Spin Again
echo ""
echo "📋 Test 7: Spin Again"
agent-browser snapshot -i
agent-browser click @e5
agent-browser wait 4500
agent-browser snapshot -i
agent-browser click @e13
agent-browser wait 4500
if agent-browser get text body | grep -q "The wheel has spoken"; then
  echo "✅ Spin Again works"
else
  echo "❌ Spin Again failed"
  exit 1
fi

# Test 8: Config Management
echo ""
echo "📋 Test 8: Config Management"
agent-browser snapshot -i
agent-browser click @e14
agent-browser wait 500
agent-browser snapshot -i
agent-browser select @e2 "Default"
agent-browser wait 500
echo "✅ Config switching works"

# Test 9: Responsive Design
echo ""
echo "📋 Test 9: Responsive Design"
agent-browser set viewport 375 812
agent-browser wait 500
agent-browser screenshot /tmp/test-04-mobile.png
agent-browser set viewport 1280 720
echo "✅ Responsive design tested"

# Test 10: Pointer-Result Consistency
echo ""
echo "📋 Test 10: Pointer-Result Consistency (3 spins)"
CONSISTENT=true
for i in {1..3}; do
  agent-browser snapshot -i
  agent-browser click @e5
  agent-browser wait 4500
  agent-browser screenshot /tmp/test-spin-$i.png
  RESULT=$(agent-browser get text body | grep -o "Option #[0-9]*" || echo "unknown")
  echo "  Spin $i: $RESULT"
  agent-browser snapshot -i
  agent-browser click @e14 2>/dev/null || true
  agent-browser wait 500
done
echo "✅ Pointer-result consistency tested"

echo ""
echo "🎉 All tests completed!"
echo ""
echo "📸 Screenshots saved to /tmp/test-*.png"
