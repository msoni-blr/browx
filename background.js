// Background service worker for QuickTodo extension
console.log('QuickTodo Background: Service worker starting...');

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('QuickTodo Background: Extension installed/updated', details);
  
  if (details.reason === 'install') {
    // First time installation
    setInitialData();
    console.log('QuickTodo Background: Welcome to QuickTodo!');
  } else if (details.reason === 'update') {
    // Extension updated
    console.log('QuickTodo Background: Extension updated from', details.previousVersion);
  }
});

// Listen for storage changes to sync across tabs
chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === 'local' && changes.todos) {
    console.log('QuickTodo Background: Todos updated');
    updateBadge();
  }
});

// Initialize data on first install
async function setInitialData() {
  try {
    // Initialize with empty todos array if not exists
    const result = await chrome.storage.local.get(['todos']);
    if (!result.todos) {
      await chrome.storage.local.set({ 
        todos: [],
        settings: {
          version: '1.0',
          installDate: new Date().toISOString()
        }
      });
      console.log('QuickTodo Background: Initial data set');
    }
  } catch (error) {
    console.error('QuickTodo Background: Error setting initial data:', error);
  }
}

// Update badge with todo count
async function updateBadge() {
  try {
    const result = await chrome.storage.local.get(['todos']);
    const todos = result.todos || [];
    const pendingCount = todos.filter(todo => !todo.completed).length;
    
    // Update badge text
    const badgeText = pendingCount > 0 ? pendingCount.toString() : '';
    await chrome.action.setBadgeText({ text: badgeText });
    
    // Update badge color
    await chrome.action.setBadgeBackgroundColor({ color: '#667eea' });
    
    // Update title with current count
    const title = pendingCount > 0 
      ? `QuickTodo - ${pendingCount} pending todo${pendingCount === 1 ? '' : 's'}`
      : 'QuickTodo - No pending todos';
    await chrome.action.setTitle({ title });
    
  } catch (error) {
    console.error('QuickTodo Background: Error updating badge:', error);
  }
}

// Clean up old todos (optional feature)
async function cleanupOldTodos() {
  try {
    const result = await chrome.storage.local.get(['todos']);
    const todos = result.todos || [];
    
    // Remove completed todos older than 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const filteredTodos = todos.filter(todo => {
      if (!todo.completed) return true; // Keep all pending todos
      const todoDate = new Date(todo.timestamp);
      return todoDate > thirtyDaysAgo; // Keep recent completed todos
    });
    
    if (filteredTodos.length !== todos.length) {
      await chrome.storage.local.set({ todos: filteredTodos });
      console.log(`QuickTodo Background: Cleaned up ${todos.length - filteredTodos.length} old completed todos`);
    }
  } catch (error) {
    console.error('QuickTodo Background: Error cleaning up todos:', error);
  }
}

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'sendToAPI') {
    sendToAPI(request.todo, request.apiSettings)
      .then(success => {
        sendResponse({ success: success });
      })
      .catch(error => {
        console.error('QuickTodo Background: API Error:', error);
        sendResponse({ success: false, error: error.message });
      });
    
    // Return true to indicate we'll send a response asynchronously
    return true;
  }
});

// API sending function (moved from content script)
async function sendToAPI(todo, apiSettings) {
  try {
    const headers = {
      'Content-Type': 'application/json'
    };
    
    // Add API key if provided
    if (apiSettings.apiKey) {
      headers['Authorization'] = `Bearer ${apiSettings.apiKey}`;
      // Alternative: headers['X-API-Key'] = apiSettings.apiKey;
    }
    
    console.log('QuickTodo Background: Sending to API:', apiSettings.url);
    
    const response = await fetch(apiSettings.url, {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        id: todo.id,
        text: todo.text,
        source_url: todo.url,
        source_title: todo.title,
        timestamp: todo.timestamp,
        completed: todo.completed,
        // Add metadata
        extension_version: '1.1'
      })
    });
    
    if (response.ok) {
      console.log('QuickTodo Background: Successfully sent to API');
      return true;
    } else {
      console.error('QuickTodo Background: API Error:', response.status, response.statusText);
      const responseText = await response.text();
      console.error('QuickTodo Background: Response:', responseText);
      return false;
    }
  } catch (error) {
    console.error('QuickTodo Background: API Send Error:', error);
    return false;
  }
}

// Update badge on startup
updateBadge();

// Optional: Run cleanup weekly
try {
  chrome.alarms.create('cleanupTodos', { 
    delayInMinutes: 1, 
    periodInMinutes: 7 * 24 * 60 // Weekly
  });

  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === 'cleanupTodos') {
      cleanupOldTodos();
    }
  });
} catch (error) {
  console.error('QuickTodo Background: Alarms not supported:', error);
}
