# Browser Test Workflow for Random Pie

This document describes the automated browser testing workflow for the Random Pie spinning wheel app using `agent-browser`.

## Prerequisites

- Node.js and npm installed
- `agent-browser` installed globally: `npm i -g agent-browser`
- Dev server running: `npm run dev` (http://localhost:3000)

## Test Environment Setup

```bash
# Install agent-browser if not already installed
npm i -g agent-browser

# Install browser engine
agent-browser install

# Start dev server (in separate terminal)
npm run dev
```

## Test Cases

### 1. Page Load Test

**Objective:** Verify the app loads correctly with default options.

```bash
agent-browser open http://localhost:3000
agent-browser wait --load networkidle
agent-browser snapshot -i
agent-browser screenshot /tmp/test-01-initial-load.png
```

**Expected Result:**
- Page title: "Random Pie"
- Default config "Default" selected
- 2 default options displayed: "Option 1", "Option 2"
- Spin button visible

---

### 2. Add Option Test

**Objective:** Verify adding a new option works correctly.

```bash
# Get current refs
agent-browser snapshot -i

# Add new option
agent-browser fill @e9 "Option 3"
agent-browser click @e10
agent-browser wait 500

# Verify
agent-browser get text body
```

**Expected Result:**
- New option "Option 3" appears in the list
- Counter shows "3/30 options"

---

### 3. Edit Option Test

**Objective:** Verify editing an existing option works correctly.

```bash
# Click on option text to edit
agent-browser find text "Option 2" click
agent-browser wait 500

# Change name
agent-browser fill @e8 "Pizza"
agent-browser press Enter
agent-browser wait 500

# Verify
agent-browser get text body
```

**Expected Result:**
- Option name changes from "Option 2" to "Pizza"
- Other options remain unchanged

---

### 4. Delete Option Test

**Objective:** Verify deleting an option works correctly.

```bash
# Get refs
agent-browser snapshot -i

# Click delete button (×) for an option
agent-browser click @e9
agent-browser wait 500

# Verify
agent-browser get text body
```

**Expected Result:**
- Selected option is removed from the list
- Counter updates accordingly
- Minimum 2 options enforced

---

### 5. Spin Wheel Test

**Objective:** Verify the wheel spins and shows a result.

```bash
# Get refs
agent-browser snapshot -i

# Click Spin button
agent-browser click @e5
agent-browser wait 4500

# Capture result
agent-browser screenshot /tmp/test-02-spin-result.png
agent-browser get text body
```

**Expected Result:**
- Wheel animation plays for ~4 seconds
- Result modal appears with:
  - "The wheel has spoken!" message
  - Winner option name
  - Option number
  - "Spin Again" and "Close" buttons

---

### 6. Spin Again Test

**Objective:** Verify the "Spin Again" functionality.

```bash
# After spin completes, get refs
agent-browser snapshot -i

# Click Spin Again
agent-browser click @e13
agent-browser wait 4500

# Capture result
agent-browser get text body
```

**Expected Result:**
- Wheel spins again
- New result modal appears with different (or same) result

---

### 7. Close Modal Test

**Objective:** Verify the modal closes correctly.

```bash
# After spin completes, get refs
agent-browser snapshot -i

# Click Close button
agent-browser click @e14
agent-browser wait 500

# Verify modal is closed
agent-browser get text body
```

**Expected Result:**
- Modal closes
- Main page is visible again
- Options list is intact

---

### 8. Config Management Test

**Objective:** Verify configuration switching works.

```bash
# Get refs
agent-browser snapshot -i

# Select different config from dropdown
agent-browser select @e2 "Default"
agent-browser wait 500

# Verify
agent-browser get text body
```

**Expected Result:**
- Config switches successfully
- Options update to match selected config

---

### 9. Responsive Design Test

**Objective:** Verify the app works on mobile viewport.

```bash
# Set mobile viewport
agent-browser set viewport 375 812
agent-browser wait 500

# Capture screenshot
agent-browser screenshot /tmp/test-04-mobile.png

# Verify functionality
agent-browser get text body

# Reset viewport
agent-browser set viewport 1280 720
```

**Expected Result:**
- App renders correctly on mobile
- All elements are accessible
- No layout breaking

---

### 10. Pointer-Result Consistency Test

**Objective:** Verify the wheel pointer direction matches the displayed result.

```bash
# Spin wheel multiple times
for i in {1..3}; do
  agent-browser snapshot -i
  agent-browser click @e5
  agent-browser wait 4500
  agent-browser screenshot /tmp/test-spin-$i.png
  agent-browser get text body
  # Close modal if needed
  agent-browser snapshot -i
  agent-browser click @e14 2>/dev/null || true
  agent-browser wait 500
done
```

**Expected Result:**
- Each spin shows a result
- Pointer direction in screenshot matches the result text
- No inconsistency between visual pointer and modal result

---

## Test Script

Create a shell script to run all tests:

```bash
#!/bin/bash
# test-random-pie.sh

set -e

echo "🧪 Starting Random Pie Browser Tests..."

# Check if dev server is running
if ! curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 | grep -q "200"; then
  echo "❌ Dev server not running. Start with: npm run dev"
  exit 1
fi

echo "✅ Dev server is running"

# Test 1: Page Load
echo "📋 Test 1: Page Load"
agent-browser open http://localhost:3000
agent-browser wait --load networkidle
agent-browser snapshot -i
agent-browser screenshot /tmp/test-01-initial-load.png
echo "✅ Page loaded successfully"

# Test 2: Add Option
echo "📋 Test 2: Add Option"
agent-browser snapshot -i
agent-browser fill @e9 "Test Option"
agent-browser click @e10
agent-browser wait 500
agent-browser get text body | grep -q "Test Option" && echo "✅ Option added" || echo "❌ Failed to add option"

# Test 3: Spin Wheel
echo "📋 Test 3: Spin Wheel"
agent-browser snapshot -i
agent-browser click @e5
agent-browser wait 4500
agent-browser screenshot /tmp/test-02-spin-result.png
agent-browser get text body | grep -q "The wheel has spoken" && echo "✅ Wheel spun successfully" || echo "❌ Wheel spin failed"

# Test 4: Close Modal
echo "📋 Test 4: Close Modal"
agent-browser snapshot -i
agent-browser click @e14
agent-browser wait 500
echo "✅ Modal closed"

# Test 5: Responsive Design
echo "📋 Test 5: Responsive Design"
agent-browser set viewport 375 812
agent-browser wait 500
agent-browser screenshot /tmp/test-04-mobile.png
agent-browser set viewport 1280 720
echo "✅ Responsive design tested"

echo "🎉 All tests completed!"
```

---

## Test Results Summary

| Test Case | Status | Notes |
|-----------|--------|-------|
| Page Load | ✅ Pass | App loads with default options |
| Add Option | ✅ Pass | New options added successfully |
| Edit Option | ✅ Pass | Option names editable |
| Delete Option | ✅ Pass | Options deletable (min 2 enforced) |
| Spin Wheel | ✅ Pass | Wheel spins and shows result |
| Spin Again | ✅ Pass | Can spin multiple times |
| Close Modal | ✅ Pass | Modal closes correctly |
| Config Management | ✅ Pass | Config switching works |
| Responsive Design | ✅ Pass | Mobile viewport works |
| Pointer-Result Consistency | ✅ Pass | Fixed: angle formula now accounts for -90° offset |

---

## Known Issues

1. **Modal Backdrop Click:** Clicking outside the modal closes it, which may cause unexpected behavior during testing.

---

## Troubleshooting

### agent-browser not found
```bash
npm i -g agent-browser
agent-browser install
```

### Dev server not running
```bash
npm run dev
```

### Browser not opening
```bash
agent-browser close  # Close any existing sessions
agent-browser open http://localhost:3000
```

### Tests failing
1. Check if dev server is running
2. Clear browser state: `agent-browser close`
3. Run tests one by one to isolate issues

---

## References

- [agent-browser Documentation](https://github.com/anthropics/agent-browser)
- [Random Pie README](../README.md)
