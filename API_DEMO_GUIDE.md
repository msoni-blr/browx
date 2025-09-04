# 🎮 Step-by-Step API Demo

## Visual Walkthrough:

### Step 1: Open Extension
```
Click Chrome Extension Icon → 📝 QuickTodo popup opens
```

### Step 2: Find API Settings
```
Look for this button: [⚙️ API Settings]
Click it →
```

### Step 3: Settings Panel Opens
```
🔗 API Integration Settings                    [✖]
┌─────────────────────────────────────────────────┐
│ API Endpoint URL:                               │
│ [https://webhook.site/your-unique-url    ]      │
│                                                 │
│ API Key (optional):                             │
│ [                                        ]      │
│                                                 │
│ ☐ Enable API sync for new todos                │
│                                                 │
│ [🧪 Test Connection] [💾 Save Settings]        │
└─────────────────────────────────────────────────┘
```

### Step 4: Configure Settings
```
1. Paste webhook.site URL in "API Endpoint URL"
2. Check ☑ "Enable API sync for new todos"
3. Click [🧪 Test Connection] (should show ✅ success)
4. Click [💾 Save Settings]
```

### Step 5: Test on Any Website
```
1. Go to reddit.com (or any site)
2. Select text: "This is interesting content"
3. Purple tooltip appears: [📝 Save as Todo] [✖]
4. Click [📝 Save as Todo]
5. See messages:
   - ✅ Todo saved!
   - 🌐 Sent to API!
```

### Step 6: Check webhook.site
```
Go back to webhook.site tab →
See your todo data appear in real-time! 🎉
```

## 🔧 Troubleshooting:

### "I don't see the ⚙️ API Settings button"
- Make sure you loaded the NEW v1.1 extension
- Reload the extension in chrome://extensions/

### "Test Connection fails"
- Check the URL is correct (starts with https://)
- Make sure webhook.site is still open
- Try a fresh webhook.site URL

### "Todo saves but no API message"
- Check that "Enable API sync" is checked ☑
- Open browser console (F12) and look for error messages

### "Data doesn't appear on webhook.site"
- Refresh the webhook.site page
- Try creating a new webhook.site URL
- Check browser network tab for failed requests
