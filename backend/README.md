# RailwayGo Backend API

A Node.js + Express backend for the RailwayGo train information website.

## Features

- Train schedules between stations
- Live train running status
- PNR status checking
- Station details and information
- Seat availability checking
- Caching for improved performance
- Rate limiting and security
- Comprehensive logging

## Quick Start

### 1. Installation

```bash
cd backend
npm install
```

### 2. Environment Setup

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Edit `.env` with your API keys:
```
PORT=5000
RAILWAY_API_KEY=your_railway_api_key_here
RAPIDAPI_KEY=your_rapidapi_key_here
```

### 3. Run the Server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

Server will run on `http://localhost:5000`

## API Endpoints

### Train Schedules
```
GET /api/train-schedules?from=NDLS&to=BCT&date=2024-01-15
```

**Response:**
```json
[
  {
    "trainNumber": "12345",
    "trainName": "Rajdhani Express",
    "from": "NDLS",
    "to": "BCT",
    "departure": "06:00",
    "arrival": "14:30",
    "duration": "8h 30m",
    "daysRunning": "Daily",
    "type": "Superfast"
  }
]
```

### Live Status
```
GET /api/live-status/12345?date=2024-01-15
```

**Response:**
```json
{
  "trainNumber": "12345",
  "trainName": "Rajdhani Express",
  "currentStation": "New Delhi",
  "delay": "On Time",
  "stations": [...],
  "lastUpdated": "2024-01-15 10:30:00"
}
```

### PNR Status
```
GET /api/pnr-status/1234567890
```

**Response:**
```json
{
  "pnr": "1234567890",
  "trainNumber": "12345",
  "status": "Confirmed",
  "passengers": [...],
  "totalFare": "2850"
}
```

### Station Details
```
GET /api/station-details/NDLS
```

**Response:**
```json
{
  "code": "NDLS",
  "name": "New Delhi Railway Station",
  "state": "Delhi",
  "zone": "Northern Railway",
  "trains": [...]
}
```

### Seat Availability
```
GET /api/seat-availability/12345/2024-01-15/SL?from=NDLS&to=BCT
```

**Response:**
```json
{
  "trainNumber": "12345",
  "seats": [
    {
      "station": "NDLS",
      "class": "SL",
      "status": "Available",
      "available": "45"
    }
  ]
}
```

## Error Handling

All endpoints return consistent error format:

```json
{
  "error": "Error Type",
  "message": "Detailed error message"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad Request (missing/invalid parameters)
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## API Integration

Currently using mock data. To integrate with real APIs:

1. **Indian Railway API**: Update `railwayService.js` with actual API calls
2. **RapidAPI**: Configure headers and endpoints in service methods
3. **Railway API**: Replace mock responses with real API integration

Example real API integration:
```javascript
async getTrainSchedules(from, to, date) {
  const response = await axios.get(`${process.env.RAILWAY_API_BASE_URL}/schedules`, {
    params: { from, to, date },
    headers: { 'X-API-Key': process.env.RAILWAY_API_KEY }
  });
  return response.data;
}
```

## Caching

- Default cache TTL: 5 minutes
- Configurable via `CACHE_TTL` environment variable
- Automatic cache invalidation

## Security Features

- CORS protection
- Rate limiting (100 requests per 15 minutes)
- Helmet security headers
- Input validation
- Error sanitization

## Logging

Logs are stored in:
- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only
- Console output in development mode

## Frontend Integration

Update your frontend API base URL to:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

## Production Deployment

1. Set `NODE_ENV=production`
2. Configure production CORS origins
3. Set up proper logging directory permissions
4. Use PM2 or similar for process management

```bash
npm install -g pm2
pm2 start server.js --name railwaygo-backend
```