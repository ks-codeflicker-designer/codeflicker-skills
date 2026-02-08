# API Design Best Practices

This guide covers RESTful API design principles for local SaaS applications.

## RESTful Conventions

### HTTP Methods

| Method | Purpose | Idempotent | Example |
|--------|---------|------------|---------|
| GET | Retrieve resources | Yes | `GET /api/items` |
| POST | Create new resource | No | `POST /api/items` |
| PUT | Update entire resource | Yes | `PUT /api/items/1` |
| PATCH | Update partial resource | No | `PATCH /api/items/1` |
| DELETE | Delete resource | Yes | `DELETE /api/items/1` |

### URL Structure

```
# Collection endpoints
GET    /api/items          # List all items
POST   /api/items          # Create new item

# Individual resource endpoints
GET    /api/items/:id      # Get single item
PUT    /api/items/:id      # Update item
PATCH  /api/items/:id      # Partial update
DELETE /api/items/:id      # Delete item

# Nested resources
GET    /api/users/:id/posts          # User's posts
POST   /api/users/:id/posts          # Create post for user
GET    /api/users/:id/posts/:postId  # Specific user post
```

## Request/Response Format

### Success Responses

```json
// GET /api/items (200 OK)
[
  {
    "id": 1,
    "title": "Item 1",
    "description": "Description",
    "created_at": "2024-01-01T00:00:00Z"
  }
]

// POST /api/items (201 Created)
{
  "id": 2,
  "title": "New Item",
  "description": "New Description",
  "created_at": "2024-01-02T00:00:00Z"
}

// PUT /api/items/1 (200 OK)
{
  "id": 1,
  "title": "Updated Item",
  "description": "Updated Description",
  "created_at": "2024-01-01T00:00:00Z"
}

// DELETE /api/items/1 (200 OK or 204 No Content)
{
  "success": true
}
```

### Error Responses

```json
// 400 Bad Request
{
  "error": "Title is required",
  "field": "title"
}

// 404 Not Found
{
  "error": "Item not found",
  "id": 999
}

// 500 Internal Server Error
{
  "error": "Failed to create item",
  "message": "Database connection failed"
}
```

## Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT, PATCH, DELETE |
| 201 | Created | Successful POST |
| 204 | No Content | Successful DELETE with no response body |
| 400 | Bad Request | Invalid input data |
| 401 | Unauthorized | Authentication required |
| 403 | Forbidden | Authenticated but no permission |
| 404 | Not Found | Resource doesn't exist |
| 422 | Unprocessable Entity | Validation failed |
| 500 | Internal Server Error | Server error |

## Pagination

For large datasets, implement pagination:

```javascript
// Express example
app.get('/api/items', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;
  
  const items = db.prepare('SELECT * FROM items LIMIT ? OFFSET ?').all(limit, offset);
  const total = db.prepare('SELECT COUNT(*) as count FROM items').get().count;
  
  res.json({
    data: items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
});
```

Response:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

## Filtering and Sorting

```javascript
// Express example
app.get('/api/items', (req, res) => {
  const { status, sort = 'created_at', order = 'desc' } = req.query;
  
  let query = 'SELECT * FROM items';
  const params = [];
  
  if (status) {
    query += ' WHERE status = ?';
    params.push(status);
  }
  
  query += ` ORDER BY ${sort} ${order}`;
  
  const items = db.prepare(query).all(...params);
  res.json(items);
});
```

Request:
```
GET /api/items?status=active&sort=title&order=asc
```

## Validation

### Backend Validation (Express)

```javascript
const validateItem = (req, res, next) => {
  const { title, description } = req.body;
  
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Title is required', field: 'title' });
  }
  
  if (title.length > 200) {
    return res.status(400).json({ error: 'Title too long (max 200 chars)', field: 'title' });
  }
  
  if (description && description.length > 2000) {
    return res.status(400).json({ error: 'Description too long (max 2000 chars)', field: 'description' });
  }
  
  next();
};

app.post('/api/items', validateItem, (req, res) => {
  // Create item
});
```

### Backend Validation (Flask)

```python
from flask import request, jsonify

def validate_item_data(data):
    errors = []
    
    if not data.get('title') or not data['title'].strip():
        errors.append({'field': 'title', 'error': 'Title is required'})
    elif len(data['title']) > 200:
        errors.append({'field': 'title', 'error': 'Title too long (max 200 chars)'})
    
    if data.get('description') and len(data['description']) > 2000:
        errors.append({'field': 'description', 'error': 'Description too long (max 2000 chars)'})
    
    return errors

@app.route('/api/items', methods=['POST'])
def create_item():
    data = request.json
    errors = validate_item_data(data)
    
    if errors:
        return jsonify({'errors': errors}), 400
    
    # Create item
```

## CORS Configuration

### Express

```javascript
import cors from 'cors';

// Development (allow all)
app.use(cors());

// Production (specific origin)
app.use(cors({
  origin: 'https://yourdomain.com',
  credentials: true
}));

// Multiple origins
const allowedOrigins = ['http://localhost:5173', 'https://yourdomain.com'];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));
```

### Flask

```python
from flask_cors import CORS

# Development (allow all)
CORS(app)

# Production (specific origin)
CORS(app, origins=['https://yourdomain.com'])

# Multiple origins with credentials
CORS(app, origins=['http://localhost:5173', 'https://yourdomain.com'], supports_credentials=True)
```

## Rate Limiting

### Express with express-rate-limit

```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);
```

### Flask with flask-limiter

```python
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address

limiter = Limiter(
    app,
    key_func=get_remote_address,
    default_limits=["100 per hour"]
)

@app.route('/api/items', methods=['POST'])
@limiter.limit("10 per minute")
def create_item():
    # Create item
```

## Security Best Practices

### SQL Injection Prevention

✅ **Always use parameterized queries:**

```javascript
// Express (better-sqlite3)
// GOOD
const items = db.prepare('SELECT * FROM items WHERE id = ?').all(id);

// BAD - SQL Injection vulnerable!
const items = db.prepare(`SELECT * FROM items WHERE id = ${id}`).all();
```

```python
# Flask (SQLAlchemy)
# GOOD
items = Item.query.filter_by(status=status).all()

# BAD - SQL Injection vulnerable!
items = db.session.execute(f"SELECT * FROM items WHERE status = '{status}'")
```

### Input Sanitization

```javascript
// Express
const sanitizeInput = (input) => {
  if (typeof input !== 'string') return '';
  return input.trim().replace(/[<>]/g, ''); // Remove basic HTML tags
};

app.post('/api/items', (req, res) => {
  const title = sanitizeInput(req.body.title);
  const description = sanitizeInput(req.body.description);
  // ...
});
```

### Authentication Headers

```javascript
// Express
app.use((req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  next();
});
```

## Testing APIs

### Using curl

```bash
# GET request
curl http://localhost:3000/api/items

# POST request
curl -X POST http://localhost:3000/api/items \
  -H "Content-Type: application/json" \
  -d '{"title": "Test Item", "description": "Test"}'

# PUT request
curl -X PUT http://localhost:3000/api/items/1 \
  -H "Content-Type: application/json" \
  -d '{"title": "Updated Item"}'

# DELETE request
curl -X DELETE http://localhost:3000/api/items/1
```

### Using JavaScript fetch

```javascript
// GET
const response = await fetch('http://localhost:3000/api/items');
const items = await response.json();

// POST
const response = await fetch('http://localhost:3000/api/items', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'Test Item',
    description: 'Test Description'
  })
});
const newItem = await response.json();

// DELETE
await fetch('http://localhost:3000/api/items/1', {
  method: 'DELETE'
});
```

## References

- [REST API Tutorial](https://restfulapi.net/)
- [HTTP Status Codes](https://httpstatuses.com/)
- [Express.js Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Flask RESTful](https://flask-restful.readthedocs.io/)
