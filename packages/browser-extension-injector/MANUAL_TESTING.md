# Idiomark Browser Extension Injector - Manual Testing Guide

This guide provides step-by-step instructions for manually testing the Idiomark Browser Extension Injector.

## Table of Contents

1. [Loading the Extension](#loading-the-extension)
2. [Platform Detection Testing](#platform-detection-testing)
3. [Profile Management Testing](#profile-management-testing)
4. [Injection Flow Testing](#injection-flow-testing)
5. [Platform-Specific Tests](#platform-specific-tests)
6. [Edge Cases and Error Handling](#edge-cases-and-error-handling)

## Loading the Extension

### Chrome/Edge (Chromium-based)

1. **Build the extension:**
   ```bash
   cd packages/browser-extension-injector
   pnpm build
   ```

2. **Open the Extensions page:**
   - Chrome: Navigate to `chrome://extensions/`
   - Edge: Navigate to `edge://extensions/`

3. **Enable Developer Mode:**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the unpacked extension:**
   - Click "Load unpacked"
   - Select the `dist/` directory in `packages/browser-extension-injector/`
   - The extension should appear in the list with the Idiomark icon

5. **Verify installation:**
   - Check that "Idiomark Injector" appears in your extensions list
   - Click the extension icon in the toolbar - popup should open
   - Check the browser console for any errors (F12 → Console)

### Firefox

> **Note:** Firefox support is not currently implemented due to Manifest V3 differences. The extension uses Chrome-specific APIs.

## Platform Detection Testing

### Test Objective
Verify that the extension correctly detects the active AI platform.

### Test Steps

1. **Open each supported platform:**
   - ChatGPT: `https://chatgpt.com/`
   - Claude: `https://claude.ai/`
   - Gemini: `https://gemini.google.com/`

2. **Check the platform badge in the popup:**
   - Click the extension icon on each platform
   - Verify the platform name is displayed correctly:
     - ChatGPT → "ChatGPT"
     - Claude → "Claude"
     - Gemini → "Gemini"
   - Verify the platform dot color matches the expected color

3. **Test unknown platform:**
   - Navigate to a non-supported site (e.g., `https://example.com`)
   - Click the extension icon
   - Verify the badge shows "Unknown" or similar

### Expected Results
| URL | Platform Badge | Color |
|-----|----------------|-------|
| chatgpt.com | ChatGPT | Green |
| claude.ai | Claude | Orange |
| gemini.google.com | Gemini | Blue |
| Other sites | Unknown | Gray |

## Profile Management Testing

### Test Objective
Verify that users can import, view, select, and delete Idiomark profiles.

### Test Prerequisites
Use the sample profile at `public/sample-profile.idiomark.json` or create a custom Idiomark profile.

### Test Steps

#### 1. Import a Profile

1. Click the extension icon to open the popup
2. Click the "Import" button
3. Select a valid `.json`, `.idiomark`, or `.idiomark` file
4. Verify:
   - The profile appears in the profile list
   - The profile name and description are displayed
   - The profile is automatically set as active (when no profile was active)

#### 2. Select Active Profile

1. Import multiple profiles (use different test profiles)
2. Click on a profile card to select it
3. Verify:
   - The selected profile shows a visible selection indicator
   - The "Inject Profile" button becomes enabled
   - Other profile cards are deselected

#### 3. Delete a Profile

1. Hover over a profile card
2. Click the delete button (trash icon)
3. Confirm deletion if prompted
4. Verify:
   - The profile is removed from the list
   - If the active profile was deleted, no profile is selected
   - The "Inject Profile" button is disabled

#### 4. View Profile Details

1. Click on a profile card
2. Verify the following details are visible:
   - Profile name
   - Voice/tone description
   - Domains/expertise areas
   - Key values

### Expected Results
- Profile list updates immediately on all operations
- Active profile persists across browser restarts
- Import rejects invalid files (shows error message)

## Injection Flow Testing

### Test Objective
Verify that the extension correctly injects profiles into supported platforms.

### Test Prerequisites
- At least one profile imported and selected
- Platform-specific accounts (ChatGPT/Claude/Gemini)

### Test Steps

#### 1. Basic Injection

1. Navigate to a supported platform (e.g., `https://claude.ai`)
2. Open the extension popup
3. Select a profile
4. Click "Inject Profile"
5. Verify:
   - Success message is shown
   - Platform settings page opens in a new tab
   - Instructions are copied to clipboard (check with Ctrl+V)
   - No console errors

#### 2. Manual Settings Update

After injection:
1. On the platform's settings page
2. Locate the "Custom Instructions" or equivalent field
3. Paste the injected content (Ctrl+V)
4. Save the settings
5. Start a new conversation
6. Verify the AI responds using the injected personality

#### 3. Copy Prompt Only

1. Select a profile
2. Click "Copy Prompt" button
3. Verify:
   - Success message is shown
   - Prompt is copied to clipboard
   - Settings page does NOT open (unlike inject button)

### Expected Results
- Injection completes without errors
- Copied instructions are properly formatted
- Settings page opens to the correct location

## Platform-Specific Tests

### ChatGPT (`chatgpt.com`)

**Settings Location:** Settings modal → Personalization

**Custom Instructions Fields:**
- "What would you like ChatGPT to know about you?"
- "How would you like ChatGPT to respond?"

**Test Steps:**
1. Inject a profile into ChatGPT
2. Verify the settings page opens
3. Paste into BOTH fields — the clipboard contains both parts separated by a
   `----------` split marker (part 1 above the marker, part 2 below)
4. Save and test with a new conversation

**Expected Behavior:**
- About You section is pasted into first field
- How to Respond section is pasted into second field
- Each field respects 1500 character limit

### Claude (`claude.ai`)

**Settings Location:** Account → Custom Instructions

**Custom Instructions Field:** Single text area

**Test Steps:**
1. Inject a profile into Claude
2. Verify the settings page opens
3. Paste the combined instructions into the single field
4. Save and test with a new conversation

**Expected Behavior:**
- Combined instructions (About You + How to Respond)
- Single text area, no character limit issues

### Gemini (`gemini.google.com`)

**Settings Location:** Settings → System Instructions

**System Instructions Field:** Single text area

**Test Steps:**
1. Inject a profile into Gemini
2. Verify the settings page opens
3. Paste the instructions into the system instructions field
4. Save and test with a new conversation

**Expected Behavior:**
- Combined instructions
- Applied at the system prompt level

## Edge Cases and Error Handling

### Test Cases

#### 1. No Active Profile

**Steps:**
1. Clear all profiles
2. Click "Inject Profile"
3. **Expected:** Error message "No profile selected"

#### 2. Invalid Profile File

**Steps:**
1. Create a JSON file with invalid Idiomark schema
2. Try to import
3. **Expected:** Error message about invalid format

#### 3. Injection on Unsupported Site

**Steps:**
1. Navigate to `https://example.com`
2. Try to inject
3. **Expected:** Error or button disabled with message "Unsupported platform"

#### 4. Clipboard Permission Denied

**Steps:**
1. Deny clipboard permission in browser settings
2. Try to inject
3. **Expected:** Graceful error handling with user guidance

#### 5. Multiple Rapid Injections

**Steps:**
1. Click "Inject" button multiple times rapidly
2. **Expected:** Only one injection is triggered, no duplicate messages

#### 6. Profile with Empty Fields

**Steps:**
1. Import a profile with missing optional fields
2. Inject the profile
3. **Expected:** Successful injection with available data

## Debugging Tips

### Open Developer Tools

1. **Background Script:**
   - Go to `chrome://extensions/`
   - Find "Idiomark Injector"
   - Click "Service worker" link to open background script console

2. **Popup:**
   - Open the extension popup
   - Right-click → Inspect
   - Check the console for errors

3. **Content Script:**
   - Navigate to a supported platform
   - Open DevTools (F12)
   - Check the Console tab for `[Idiomark Injector]` messages

### Common Issues

| Issue | Solution |
|-------|----------|
| Extension not loading | Check `pnpm build` completed successfully |
| Icons not showing | Verify PNG files exist in `public/icons/` |
| Injection not working | Check content script loaded in DevTools |
| Platform detection failing | Check URL patterns in `src/types/platform.ts` |
| Profile import failing | Validate JSON schema matches `IdiomarkProfile` type |

### Console Log Prefixes

All extension logs are prefixed for easy filtering:
- `[Idiomark Injector]` - General extension logs
- `[Idiomark Injector] Background` - Background service worker
- `[Idiomark Injector] ChatGPT` - ChatGPT content script
- `[Idiomark Injector] Claude` - Claude content script
- `[Idiomark Injector] Gemini` - Gemini content script

## Test Checklist

Use this checklist to verify all functionality:

- [ ] Extension loads without errors
- [ ] Popup opens correctly
- [ ] Platform detection works for all supported platforms
- [ ] Can import a valid Idiomark profile
- [ ] Invalid profiles are rejected
- [ ] Can select and deselect profiles
- [ ] Active profile persists across sessions
- [ ] Can delete profiles
- [ ] Injection works on ChatGPT
- [ ] Injection works on Claude
- [ ] Injection works on Gemini
- [ ] Instructions are copied to clipboard
- [ ] Settings page opens after injection
- [ ] Error messages are user-friendly
- [ ] No console errors during normal operation

## Reporting Issues

When reporting bugs, include:
1. Browser name and version
2. Platform being tested (ChatGPT/Claude/Gemini)
3. Steps to reproduce
4. Expected vs actual behavior
5. Console error messages
6. Screenshots if relevant
