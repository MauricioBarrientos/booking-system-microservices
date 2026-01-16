# API Documentation for Booking System Microservices

## Auth Service

### POST /auth/register
Register a new user

**Request Body:**
```json
{
  "name": "string",
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "accessToken": "string",
  "refreshToken": "string"
}
```

### POST /auth/login
Login with existing credentials

**Request Body:**
```json
{
  "email": "string",
  "password": "string"
}
```

**Response:**
```json
{
  "accessToken": "string",
  "refreshToken": "string",
  "user": {
    "id": "string",
    "name": "string",
    "email": "string",
    "role": "string"
  }
}
```

## User Service

### GET /users/me
Get current user profile (requires authentication)

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "role": "string"
}
```

### PUT /users/:id
Update user profile (requires authentication)

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "string",
  "email": "string"
}
```

**Response:**
```json
{
  "id": "string",
  "name": "string",
  "email": "string",
  "role": "string"
}
```

## Resource Service

### GET /resources
Get all available resources

**Response:**
```json
[
  {
    "id": "string",
    "name": "string",
    "type": "string",
    "capacity": "number",
    "location": "string",
    "timeSlots": [
      {
        "id": "string",
        "resourceId": "string",
        "startTime": "date",
        "endTime": "date",
        "isAvailable": "boolean"
      }
    ]
  }
]
```

### GET /resources/:id
Get a specific resource by ID

**Response:**
```json
{
  "id": "string",
  "name": "string",
  "type": "string",
  "capacity": "number",
  "location": "string",
  "timeSlots": [...]
}
```

### GET /resources/:id/available-timeslots
Get available time slots for a resource

**Query Parameters:**
- startDate (optional)
- endDate (optional)

**Response:**
```json
[
  {
    "id": "string",
    "resourceId": "string",
    "startTime": "date",
    "endTime": "date",
    "isAvailable": "boolean"
  }
]
```

### POST /resources
Create a new resource (requires admin authentication)

**Headers:**
```
Authorization: Bearer {token}
```

**Request Body:**
```json
{
  "name": "string",
  "type": "string",
  "capacity": "number",
  "location": "string"
}
```

**Response:**
```json
{
  "id": "string",
  "name": "string",
  "type": "string",
  "capacity": "number",
  "location": "string",
  "timeSlots": [...]
}
```

## Reservation Service

### POST /reservations
Create a new reservation

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- userId (required)

**Request Body:**
```json
{
  "resourceId": "string",
  "startTime": "date",
  "endTime": "date"
}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "resourceId": "string",
  "startTime": "date",
  "endTime": "date",
  "status": "string"
}
```

### GET /reservations/my
Get current user's reservations

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- userId (required)

**Response:**
```json
[
  {
    "id": "string",
    "userId": "string",
    "resourceId": "string",
    "startTime": "date",
    "endTime": "date",
    "status": "string"
  }
]
```

### GET /reservations/:id
Get a specific reservation by ID

**Headers:**
```
Authorization: Bearer {token}
```

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "resourceId": "string",
  "startTime": "date",
  "endTime": "date",
  "status": "string"
}
```

### DELETE /reservations/:id
Cancel a reservation

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- userId (required)

**Response:**
```json
{
  "id": "string",
  "userId": "string",
  "resourceId": "string",
  "startTime": "date",
  "endTime": "date",
  "status": "CANCELLED"
}
```