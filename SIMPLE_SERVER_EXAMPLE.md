# 💡 Simple API Server Example (Node.js)

If you want to save todos to your own database, here's a basic server:

```javascript
const express = require('express');
const app = express();

app.use(express.json());

// Allow requests from Chrome extension
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', '*');
  res.header('Access-Control-Allow-Methods', '*');
  next();
});

// Receive todos from extension
app.post('/todos', (req, res) => {
  const todo = req.body;
  console.log('📝 New todo received:', todo.text);
  
  // Save to database here (add your database code)
  // Example: await database.todos.create(todo);
  
  res.json({ success: true, message: 'Todo saved!' });
});

app.listen(3000, () => {
  console.log('🚀 Todo API running on http://localhost:3000');
});
```

**To use this:**
1. Save as `server.js`
2. Run: `npm init -y && npm install express`
3. Run: `node server.js`
4. Use `http://localhost:3000/todos` as your API URL
