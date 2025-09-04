// Popup JavaScript - manages the todo list interface
class TodoPopup {
  constructor() {
    this.todos = [];
    this.currentFilter = 'all';
    this.init();
  }

  async init() {
    // Load todos from storage
    await this.loadTodos();
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Render initial state
    this.render();
    
    console.log('QuickTodo Popup: Initialized with', this.todos.length, 'todos');
  }

  async loadTodos() {
    try {
      const result = await chrome.storage.local.get(['todos']);
      this.todos = result.todos || [];
    } catch (error) {
      console.error('QuickTodo: Error loading todos:', error);
      this.todos = [];
    }
  }

  async saveTodos() {
    try {
      await chrome.storage.local.set({ todos: this.todos });
    } catch (error) {
      console.error('QuickTodo: Error saving todos:', error);
    }
  }

  setupEventListeners() {
    // Filter tabs
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        this.setFilter(e.target.dataset.filter);
      });
    });

    // Control buttons
    document.getElementById('clearCompleted').addEventListener('click', () => {
      this.clearCompleted();
    });

    document.getElementById('exportTodos').addEventListener('click', () => {
      this.exportTodos();
    });

    document.getElementById('apiSettings').addEventListener('click', () => {
      this.showAPISettings();
    });

    // API Modal events
    document.getElementById('closeModal').addEventListener('click', () => {
      this.hideAPISettings();
    });

    document.getElementById('saveApiSettings').addEventListener('click', () => {
      this.saveAPISettings();
    });

    document.getElementById('testApi').addEventListener('click', () => {
      this.testAPIConnection();
    });
  }

  setFilter(filter) {
    this.currentFilter = filter;
    
    // Update active tab
    document.querySelectorAll('.filter-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.filter === filter);
    });
    
    this.render();
  }

  getFilteredTodos() {
    switch (this.currentFilter) {
      case 'completed':
        return this.todos.filter(todo => todo.completed);
      case 'pending':
        return this.todos.filter(todo => !todo.completed);
      default:
        return this.todos;
    }
  }

  async toggleTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      await this.saveTodos();
      this.render();
    }
  }

  async deleteTodo(id) {
    if (confirm('Are you sure you want to delete this todo?')) {
      this.todos = this.todos.filter(t => t.id !== id);
      await this.saveTodos();
      this.render();
    }
  }

  async clearCompleted() {
    const completedCount = this.todos.filter(t => t.completed).length;
    if (completedCount === 0) {
      alert('No completed todos to clear!');
      return;
    }
    
    if (confirm(`Delete ${completedCount} completed todo${completedCount === 1 ? '' : 's'}?`)) {
      this.todos = this.todos.filter(t => !t.completed);
      await this.saveTodos();
      this.render();
    }
  }

  exportTodos() {
    const exportData = {
      exportDate: new Date().toISOString(),
      totalTodos: this.todos.length,
      todos: this.todos.map(todo => ({
        text: todo.text,
        url: todo.url,
        title: todo.title,
        timestamp: todo.timestamp,
        completed: todo.completed
      }))
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json'
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quicktodo-export-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  render() {
    this.updateStats();
    this.renderTodos();
  }

  updateStats() {
    const total = this.todos.length;
    const completed = this.todos.filter(t => t.completed).length;
    const pending = total - completed;

    document.getElementById('totalCount').textContent = total;
    document.getElementById('completedCount').textContent = completed;
    document.getElementById('pendingCount').textContent = pending;
  }

  renderTodos() {
    const todoList = document.getElementById('todoList');
    const emptyState = document.getElementById('emptyState');
    const filteredTodos = this.getFilteredTodos();

    if (filteredTodos.length === 0) {
      todoList.style.display = 'none';
      emptyState.classList.remove('hidden');
      
      // Update empty state message based on filter
      const emptyTitle = emptyState.querySelector('h3');
      const emptyText = emptyState.querySelector('p');
      
      if (this.currentFilter === 'completed') {
        emptyTitle.textContent = 'No completed todos!';
        emptyText.textContent = 'Complete some todos to see them here.';
      } else if (this.currentFilter === 'pending') {
        emptyTitle.textContent = 'No pending todos!';
        emptyText.textContent = 'All caught up! Great job! 🎉';
      } else {
        emptyTitle.textContent = 'No todos yet!';
        emptyText.textContent = 'Select text on any webpage and save it as a todo item.';
      }
      
      return;
    }

    emptyState.classList.add('hidden');
    todoList.style.display = 'block';

    todoList.innerHTML = filteredTodos.map(todo => this.createTodoHTML(todo)).join('');

    // Add event listeners to todo items
    filteredTodos.forEach(todo => {
      const todoElement = document.getElementById(`todo-${todo.id}`);
      const checkbox = todoElement.querySelector('.todo-checkbox');
      const deleteBtn = todoElement.querySelector('.action-btn.delete');
      const urlLink = todoElement.querySelector('.todo-url');

      checkbox.addEventListener('change', () => this.toggleTodo(todo.id));
      deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteTodo(todo.id);
      });
      
      if (urlLink) {
        urlLink.addEventListener('click', (e) => {
          e.stopPropagation();
          chrome.tabs.create({ url: todo.url });
        });
      }
    });
  }

  createTodoHTML(todo) {
    const formattedDate = new Date(todo.timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const truncatedText = todo.text.length > 150 
      ? todo.text.substring(0, 150) + '...' 
      : todo.text;

    const truncatedTitle = todo.title.length > 50 
      ? todo.title.substring(0, 50) + '...' 
      : todo.title;

    return `
      <div class="todo-item ${todo.completed ? 'completed' : ''}" id="todo-${todo.id}">
        <div class="todo-header">
          <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
          <div class="todo-content">
            <div class="todo-text">${this.escapeHtml(truncatedText)}</div>
            <div class="todo-meta">
              <div class="todo-source">
                <span>📄</span>
                <a href="#" class="todo-url" title="${this.escapeHtml(todo.title)}">
                  ${this.escapeHtml(truncatedTitle)}
                </a>
              </div>
              <div class="todo-actions">
                <button class="action-btn delete" title="Delete todo">🗑️</button>
              </div>
            </div>
          </div>
        </div>
        <div class="todo-timestamp">${formattedDate}</div>
      </div>
    `;
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  async showAPISettings() {
    // Load current settings
    const result = await chrome.storage.local.get(['apiSettings']);
    const apiSettings = result.apiSettings || {};
    
    // Populate form
    document.getElementById('apiUrl').value = apiSettings.url || '';
    document.getElementById('apiKey').value = apiSettings.apiKey || '';
    document.getElementById('enableApi').checked = apiSettings.enabled || false;
    
    // Show modal
    document.getElementById('apiModal').classList.add('show');
  }

  hideAPISettings() {
    document.getElementById('apiModal').classList.remove('show');
  }

  async saveAPISettings() {
    const apiSettings = {
      url: document.getElementById('apiUrl').value.trim(),
      apiKey: document.getElementById('apiKey').value.trim(),
      enabled: document.getElementById('enableApi').checked
    };
    
    // Validate URL if provided
    if (apiSettings.url && !this.isValidURL(apiSettings.url)) {
      alert('Please enter a valid URL (must start with http:// or https://)');
      return;
    }
    
    try {
      await chrome.storage.local.set({ apiSettings });
      console.log('QuickTodo: API settings saved');
      this.hideAPISettings();
      
      // Show success message
      this.showMessage('API settings saved successfully!', 'success');
    } catch (error) {
      console.error('QuickTodo: Error saving API settings:', error);
      this.showMessage('Error saving API settings', 'error');
    }
  }

  async testAPIConnection() {
    const url = document.getElementById('apiUrl').value.trim();
    const apiKey = document.getElementById('apiKey').value.trim();
    
    if (!url) {
      alert('Please enter an API URL first');
      return;
    }
    
    try {
      // Use background script to test the API
      const testTodo = {
        id: Date.now(),
        text: 'Test todo from QuickTodo extension',
        source_url: 'chrome-extension://test',
        source_title: 'API Test',
        timestamp: new Date().toISOString(),
        completed: false
      };
      
      const testSettings = {
        url: url,
        apiKey: apiKey,
        enabled: true
      };
      
      chrome.runtime.sendMessage({
        action: 'sendToAPI',
        todo: testTodo,
        apiSettings: testSettings
      }, (response) => {
        if (response && response.success) {
          this.showMessage('✅ API connection successful!', 'success');
        } else {
          this.showMessage(`❌ API Error: ${response ? response.error : 'No response'}`, 'error');
        }
      });
      
    } catch (error) {
      this.showMessage(`❌ Connection failed: ${error.message}`, 'error');
    }
  }

  isValidURL(string) {
    try {
      const url = new URL(string);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch (_) {
      return false;
    }
  }

  showMessage(message, type) {
    // Create temporary message element
    const messageEl = document.createElement('div');
    messageEl.textContent = message;
    messageEl.style.position = 'fixed';
    messageEl.style.top = '10px';
    messageEl.style.right = '10px';
    messageEl.style.padding = '10px 15px';
    messageEl.style.borderRadius = '5px';
    messageEl.style.zIndex = '10000';
    messageEl.style.fontSize = '12px';
    messageEl.style.fontWeight = 'bold';
    
    if (type === 'success') {
      messageEl.style.background = '#4CAF50';
      messageEl.style.color = 'white';
    } else {
      messageEl.style.background = '#f44336';
      messageEl.style.color = 'white';
    }
    
    document.body.appendChild(messageEl);
    
    setTimeout(() => {
      if (messageEl.parentNode) {
        messageEl.parentNode.removeChild(messageEl);
      }
    }, 3000);
  }
}

// Initialize the popup when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new TodoPopup();
});
