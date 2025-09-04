# 🚀 API Integration Examples

## Simple Node.js/Express Server

```javascript
const express = require('express');
const app = express();

app.use(express.json());

// CORS for Chrome extension
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  next();
});

// Receive todos from extension
app.post('/todos', (req, res) => {
  console.log('New todo received:', req.body);
  
  // Save to database here
  // const todo = req.body;
  // await db.todos.create(todo);
  
  res.json({ success: true, id: req.body.id });
});

app.listen(3000, () => {
  console.log('Todo API running on port 3000');
});
```

## Python Flask Server

```python
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # Allow Chrome extension requests

@app.route('/todos', methods=['POST'])
def create_todo():
    todo_data = request.json
    print(f"New todo: {todo_data}")
    
    # Save to your database
    # db.session.add(Todo(**todo_data))
    # db.session.commit()
    
    return jsonify({"success": True, "id": todo_data["id"]})

if __name__ == '__main__':
    app.run(debug=True, port=3000)
```

## Webhook.site (for testing)

1. Go to https://webhook.site/
2. Copy your unique URL
3. Use it as your API endpoint in the extension
4. See incoming todos in real-time!

## Integration Ideas:

### 📝 Notion Integration
- Send todos to a Notion database
- Use Notion API with your integration token

### 💬 Slack Integration  
- Post todos to a Slack channel
- Use incoming webhooks

### 📱 Mobile App Sync
- Save to Firebase/Supabase
- Access from your mobile app

### 🤖 AI Processing
- Send to OpenAI API for summarization
- Categorize todos automatically

### 📊 Analytics
- Track what websites you save most content from
- Analyze your reading habits

## Payload Format:

The extension sends this JSON structure:

```json
{
  "id": 1693934567890,
  "text": "Selected text content here",
  "source_url": "https://example.com/page",
  "source_title": "Page Title",
  "timestamp": "2025-09-05T10:30:00.000Z",
  "completed": false,
  "user_agent": "Mozilla/5.0...",
  "extension_version": "1.0"
}
```

## Security Notes:

- Always use HTTPS in production
- Validate and sanitize incoming data
- Implement rate limiting
- Use proper authentication (API keys, OAuth)
- Never log sensitive data
