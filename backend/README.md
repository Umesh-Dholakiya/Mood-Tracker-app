# Mood Tracker Backend

Node.js + Express.js + MongoDB backend for the Mood Tracker application.

## 📁 Project Structure

```
backend/
├── config/
│   └── database.js          # MongoDB connection configuration
├── controllers/
│   └── moodController.js    # Mood-related business logic
├── middleware/
│   ├── errorHandler.js       # Global error handling middleware
│   └── validateMood.js       # Mood validation middleware
├── models/
│   └── MoodEntry.js          # Mongoose schema and model
├── routes/
│   └── moodRoutes.js         # API route definitions
├── server.js                 # Main application entry point
├── package.json              # Dependencies and scripts
└── .env                      # Environment variables (create this)
```

## 🚀 Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Variables

Create a `.env` file in the `backend` directory with the following variables:

```env
# MongoDB Connection
MONGO_URL=mongodb://localhost:27017/moodtracker
DB_NAME=moodtracker

# Server Port
PORT=5050

# CORS Origins (comma-separated)
CORS_ORIGINS=http://localhost:3000,http://localhost:3001

# Environment
NODE_ENV=development
```

### 3. Start MongoDB

Make sure MongoDB is running on your system. If using a local installation:

```bash
# On Windows (if MongoDB is installed as a service, it should start automatically)
# Or start manually:
mongod
```

For MongoDB Atlas (cloud), update the `MONGO_URL` in your `.env` file with your connection string.

### 4. Run the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5050` (or the port specified in your `.env` file).

## 📡 API Endpoints

### Base URL: `http://localhost:5050/api`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/` | Root endpoint - API welcome message |
| POST | `/moods` | Create a new mood entry |
| GET | `/moods` | Get all mood entries (supports `start_date` and `end_date` query params) |
| GET | `/moods/stats` | Get mood statistics grouped by date |
| DELETE | `/moods/:mood_id` | Delete a mood entry |
| GET | `/moods/export/csv` | Export moods as CSV file |
| GET | `/moods/export/json` | Export moods as JSON file |

### Health Check

- `GET /health` - Server health check endpoint

## 📝 API Examples

### Create Mood Entry
```bash
POST /api/moods
Content-Type: application/json

{
  "mood_type": "great",
  "mood_emoji": "😄",
  "note": "Feeling fantastic today!"
}
```

### Get All Mood Entries
```bash
GET /api/moods
GET /api/moods?start_date=2024-01-01&end_date=2024-01-31
```

### Get Mood Statistics
```bash
GET /api/moods/stats
```

### Delete Mood Entry
```bash
DELETE /api/moods/{mood_id}
```

## 🏗️ Architecture

### Models (`models/`)
- Define Mongoose schemas and models
- Handle data validation at schema level
- Define data transformations

### Controllers (`controllers/`)
- Contain business logic
- Handle request/response
- Interact with models

### Routes (`routes/`)
- Define API endpoints
- Map routes to controllers
- Apply middleware

### Middleware (`middleware/`)
- Request validation
- Error handling
- Authentication (if needed in future)

### Config (`config/`)
- Database connections
- Environment configurations
- Third-party service configurations

## 🔧 Development

### Adding New Features

1. **Add Model**: Create schema in `models/`
2. **Add Controller**: Add business logic in `controllers/`
3. **Add Routes**: Define endpoints in `routes/`
4. **Add Middleware**: Add validation/error handling in `middleware/`

### Error Handling

The application uses centralized error handling:
- Validation errors return 400 status
- Not found errors return 404 status
- Server errors return 500 status
- All errors are logged to console

## 📦 Dependencies

- **express**: Web framework
- **mongoose**: MongoDB ODM
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variable management
- **uuid**: Unique ID generation

## 🔒 Security Notes

- CORS is configured to allow requests from specified origins
- Input validation is performed on all POST requests
- MongoDB injection is prevented by Mongoose
- Environment variables are used for sensitive data

## 📚 Notes

- The backend uses MongoDB with Mongoose for data modeling
- All timestamps are stored in UTC
- The API follows RESTful conventions
- CORS is configured to allow requests from the frontend
- Error handling is centralized for consistent responses
