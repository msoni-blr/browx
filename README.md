# 📝 QuickTodo - Chrome Extension

A Chrome browser extension that lets you save selected text from any webpage as todo items instantly! Perfect for researchers, students, and anyone who wants to quickly capture important information while browsing.

## ✨ Features

- **🖱️ One-Click Selection**: Simply select text on any webpage and click "Save as Todo"
- **💾 Local Storage**: All todos are stored locally in your browser - private and secure
- **📊 Smart Organization**: Filter todos by All, Pending, or Completed
- **📈 Statistics**: Track your productivity with todo counts
- **🌐 Source Tracking**: Each todo remembers which website it came from
- **📤 Export Functionality**: Export all your todos as JSON for backup
- **🧹 Cleanup Tools**: Clear completed todos to stay organized
- **⚡ Lightning Fast**: Lightweight and doesn't slow down your browsing


## 🚀 Installation

1. Download or clone this repository.
2. Ensure all extension files and the `icons/` folder are in a single directory (e.g., `QuickTodo`).
3. Open Chrome and go to `chrome://extensions/`.
4. Enable Developer Mode (top right).
5. Click "Load unpacked" and select your extension folder.
6. (Optional) Pin the extension for quick access.


## 📖 Usage

- Select text on any webpage and click "📝 Save as Todo" in the popup.
- Manage todos via the extension popup: check off, filter, delete, or export todos.


## �️ File Structure

```
QuickTodo/
├── manifest.json
├── background.js
├── content.js
├── content.css
├── popup.html
├── popup.js
├── popup.css
└── icons/
    ├── icon16.png
    ├── icon32.png
    ├── icon48.png
    └── icon128.png
```


## 📦 Packaging & Distribution

1. Ensure all required files are in a single folder (see File Structure above).
2. To create a ZIP for publishing:
    - On macOS/Linux:
      ```sh
      zip -r quicktodo.zip manifest.json background.js content.js content.css popup.html popup.js popup.css icons/
      ```
    - On Windows: Select all files and folders, right-click, and choose "Send to > Compressed (zipped) folder".
3. To generate a `dist` folder:
    ```sh
    mkdir dist
    cp manifest.json background.js content.js content.css popup.html popup.js popup.css -t dist/
    cp -R icons dist/
    cd dist
    zip -r quicktodo.zip .
    ```
4. For Chrome Web Store publishing:
    - Go to the [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/developer/dashboard)
    - Click "Add new item", upload your ZIP, fill out details, and submit for review.

### Terminal Commands for Packaging

Below are the terminal commands you can use on macOS/Linux to package your Chrome extension:

```sh
# Navigate to your extension folder
cd /path/to/QuickTodo

# Create a ZIP archive of all required files and folders
zip -r quicktodo.zip manifest.json background.js content.js content.css popup.html popup.js popup.css icons/
```

On Windows, you can use File Explorer to select all files and folders, right-click, and choose "Send to > Compressed (zipped) folder".





## 🔧 Technical Details

**How It Works:**
- Content script detects text selection on webpages
- Uses Chrome's storage API for local todo storage
- Background script manages extension lifecycle and badge
- Popup interface for todo management

**Privacy & Security:**
- No data collection; everything stays on your device
- Works offline; no tracking
- Todos never leave your browser

**Browser Compatibility:**
- Chrome: Fully supported (Manifest V3)
- Edge: Should work (Chromium base)
- Firefox: Minor changes needed for Manifest V2


## 🎨 Customization
- Change colors: edit `content.css` (tooltip) and `popup.css` (popup)
- Modify behavior: update `content.js`, `popup.js`, or `background.js`


## 🐛 Troubleshooting
- Extension not loading: check files, enable Developer Mode, reload extension
- Selection not working: refresh page, check console, ensure content script loads
- Todos not saving: check Chrome permissions, disable conflicting extensions, clear cache


## 🚀 Future Enhancements
- Mobile support (when Chrome extensions support mobile)
- Cloud sync (Google Drive, Dropbox)
- Tags and categories
- Search functionality
- Reminders and due dates
- Productivity analytics
- Themes and customization


## 📄 License
MIT License


## 🤝 Contributing
Contributions welcome! Fork and submit pull requests.

---


**Happy todo collecting! 📝✨**
