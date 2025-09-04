// Content script - runs on every webpage
class QuickTodoSelector {
  constructor() {
    this.selectedText = '';
    this.selectionTooltip = null;
    this.init();
  }

  init() {
    // Listen for text selection events
    document.addEventListener('mouseup', (e) => this.handleTextSelection(e));
    document.addEventListener('keyup', (e) => this.handleTextSelection(e));
    
    // Hide tooltip when clicking elsewhere
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.quicktodo-tooltip')) {
        this.hideTooltip();
      }
    });
    
    console.log('QuickTodo: Content script loaded');
  }

  handleTextSelection(event) {
    // Small delay to ensure selection is complete
    setTimeout(() => {
      const selection = window.getSelection();
      const selectedText = selection.toString().trim();
      
      if (selectedText.length > 0) {
        this.selectedText = selectedText;
        this.showTooltip(event);
        console.log('QuickTodo: Text selected:', selectedText);
      } else {
        this.hideTooltip();
      }
    }, 10);
  }

  showTooltip(event) {
    // Remove existing tooltip
    this.hideTooltip();
    
    // Create tooltip element
    this.selectionTooltip = document.createElement('div');
    this.selectionTooltip.className = 'quicktodo-tooltip';
    this.selectionTooltip.innerHTML = `
      <div class="quicktodo-tooltip-content">
        <button class="quicktodo-save-btn" title="Save as Todo">
          📝 Save as Todo
        </button>
        <button class="quicktodo-close-btn" title="Close">
          ✖
        </button>
      </div>
    `;
    
    // Position tooltip near the selection
    const selection = window.getSelection();
    if (selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      this.selectionTooltip.style.left = `${rect.left + window.scrollX}px`;
      this.selectionTooltip.style.top = `${rect.bottom + window.scrollY + 5}px`;
    }
    
    // Add event listeners
    const saveBtn = this.selectionTooltip.querySelector('.quicktodo-save-btn');
    const closeBtn = this.selectionTooltip.querySelector('.quicktodo-close-btn');
    
    saveBtn.addEventListener('click', () => this.saveTodo());
    closeBtn.addEventListener('click', () => this.hideTooltip());
    
    // Add to page
    document.body.appendChild(this.selectionTooltip);
  }

  hideTooltip() {
    if (this.selectionTooltip) {
      this.selectionTooltip.remove();
      this.selectionTooltip = null;
    }
  }

  async saveTodo() {
    if (!this.selectedText) return;
    
    try {
      // Get current todos and API settings from storage
      const result = await chrome.storage.local.get(['todos', 'apiSettings']);
      const todos = result.todos || [];
      const apiSettings = result.apiSettings || {};
      
      // Create new todo
      const newTodo = {
        id: Date.now(),
        text: this.selectedText,
        url: window.location.href,
        title: document.title,
        timestamp: new Date().toISOString(),
        completed: false
      };
      
      // Add to todos array
      todos.unshift(newTodo); // Add to beginning
      
      // Save back to storage
      await chrome.storage.local.set({ todos: todos });
      
      console.log('QuickTodo: Todo saved:', newTodo);
      
      // Send to API if enabled
      if (apiSettings.enabled && apiSettings.url) {
        // Send message to background script to handle API call
        chrome.runtime.sendMessage({
          action: 'sendToAPI',
          todo: newTodo,
          apiSettings: apiSettings
        }, (response) => {
          if (response && response.success) {
            this.showAPISuccessFeedback();
          } else {
            this.showAPIErrorFeedback();
          }
        });
      }
      
      // Show success feedback
      this.showSuccessFeedback();
      
      // Hide tooltip
      this.hideTooltip();
      
      // Clear selection
      window.getSelection().removeAllRanges();
      
    } catch (error) {
      console.error('QuickTodo: Error saving todo:', error);
      this.showErrorFeedback();
    }
  }

  showSuccessFeedback() {
    const feedback = document.createElement('div');
    feedback.className = 'quicktodo-feedback quicktodo-success';
    feedback.textContent = '✅ Todo saved!';
    feedback.style.position = 'fixed';
    feedback.style.top = '20px';
    feedback.style.right = '20px';
    feedback.style.zIndex = '999999';
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
      feedback.remove();
    }, 2000);
  }

  showErrorFeedback() {
    const feedback = document.createElement('div');
    feedback.className = 'quicktodo-feedback quicktodo-error';
    feedback.textContent = '❌ Error saving todo';
    feedback.style.position = 'fixed';
    feedback.style.top = '20px';
    feedback.style.right = '20px';
    feedback.style.zIndex = '999999';
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
      feedback.remove();
    }, 2000);
  }

  showAPISuccessFeedback() {
    const feedback = document.createElement('div');
    feedback.className = 'quicktodo-feedback quicktodo-api-success';
    feedback.textContent = '🌐 Sent to API!';
    feedback.style.position = 'fixed';
    feedback.style.top = '60px';
    feedback.style.right = '20px';
    feedback.style.zIndex = '999999';
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
      feedback.remove();
    }, 2000);
  }

  showAPIErrorFeedback() {
    const feedback = document.createElement('div');
    feedback.className = 'quicktodo-feedback quicktodo-api-error';
    feedback.textContent = '⚠️ API sync failed';
    feedback.style.position = 'fixed';
    feedback.style.top = '60px';
    feedback.style.right = '20px';
    feedback.style.zIndex = '999999';
    
    document.body.appendChild(feedback);
    
    setTimeout(() => {
      feedback.remove();
    }, 3000);
  }
}

// Initialize the selector when the page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    new QuickTodoSelector();
  });
} else {
  new QuickTodoSelector();
}
