# Analytics Dashboard Feature

## Overview
Added a comprehensive analytics dashboard to the LVL.AI task management application, providing users with visual insights into their task completion patterns and productivity trends.

## Features Implemented

### Backend (Node.js + TypeScript + MongoDB)
- **5 RESTful API Endpoints:**
  - `GET /api/analytics/weekly-overview` - Weekly statistics summary
  - `GET /api/analytics/daily-tasks?days=N` - Daily task completion data
  - `GET /api/analytics/completion-by-day?days=N` - Completion rates by day of week
  - `GET /api/analytics/best-day` - Highest performing day
  - `GET /api/analytics/tasks-by-date?month=M&year=Y` - Calendar view data

- **MongoDB Aggregation Pipelines:**
  - Efficient date-based grouping and filtering
  - Day-of-week completion rate calculations
  - Time-series data with gap filling for continuous charts

- **Authentication & Security:**
  - JWT token-based authentication on all endpoints
  - User-specific data isolation
  - Proper error handling and validation

### Frontend (React + TypeScript + Next.js)
- **Analytics API Client:**
  - Type-safe API calls using TypeScript interfaces
  - Integration with existing authentication system
  - Centralized error handling

- **Interactive Dashboard:**
  - Week/Month toggle for different time ranges
  - Real-time data visualization using Recharts
  - Line chart showing task completion trends
  - Bar chart displaying completion rates by day
  - Statistics cards (Total Completed, Average Rate, Best Day)

## Technical Stack
- **Backend:** Node.js, Express.js, TypeScript, MongoDB, Mongoose
- **Frontend:** React, Next.js, TypeScript, Recharts, Tailwind CSS
- **Authentication:** JWT tokens
- **Database:** MongoDB with aggregation pipelines

## API Documentation

### Weekly Overview
```
GET /api/analytics/weekly-overview
Authorization: Bearer <token>

Response:
{
  "totalCompleted": 23,
  "completionRate": 85,
  "xpEarned": 0,
  "currentStreak": 0
}
```

### Daily Tasks
```
GET /api/analytics/daily-tasks?days=7
Authorization: Bearer <token>

Response:
[
  {
    "date": "2025-11-26",
    "day": "Wed",
    "count": 2
  },
  ...
]
```

### Completion Rate by Day
```
GET /api/analytics/completion-by-day?days=7
Authorization: Bearer <token>

Response:
[
  {
    "day": "Mon",
    "rate": 100
  },
  ...
]
```

## Installation & Setup

### Backend
```bash
cd backend
npm install
npm run dev
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## File Structure
```
backend/src/
├── controllers/
│   └── analyticsController.ts    # Analytics business logic
├── routes/
│   ├── analyticsRoutes.ts        # Route definitions
│   └── api.ts                    # Updated with analytics routes
└── middleware/
    └── auth.ts                   # JWT authentication

frontend/src/
├── lib/api/
│   ├── analytics.ts              # Analytics API client
│   └── index.ts                  # API exports
└── components/home/
    └── TaskCompletionGraph.tsx   # Analytics dashboard component
```

## Demo
- Navigate to http://localhost:3000/home after logging in
- View weekly and monthly task completion trends
- Track productivity metrics with real-time data

## Future Enhancements
- Export analytics data (CSV/PDF)
- Custom date range selection
- Goal setting and tracking
- Productivity insights and recommendations
- Team analytics (for collaborative features)

## Author
Nathan Rubayiza  
NYU Computer Science Graduate Student  
Assignment: LVL.AI Feature Extension  
Date: November 2025
