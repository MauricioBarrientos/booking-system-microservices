# Sequence Diagram Description: Create Reservation Flow

The following diagram illustrates the sequence of interactions when a user creates a reservation:

```
Client        API Gateway      Auth Service     Resource Service    Reservation Service
  │                │                  │                  │                    │
  │ POST /reservations    │                  │                  │                    │
  │─────────────────►│                  │                  │                    │
  │                  │                  │                  │                    │
  │                  │Validate JWT Token│                  │                    │
  │                  │─────────────────►│                  │                    │
  │                  │                  │                  │                    │
  │                  │◄─────────────────│                  │                    │
  │                  │ Return validation│                  │                    │
  │                  │ result           │                  │                    │
  │                  │                  │                  │                    │
  │                  │ GET /resources/{id}/available-timeslots │                    │
  │                  │───────────────────────────────────────►│                    │
  │                  │                  │                  │                    │
  │                  │◄───────────────────────────────────────│                    │
  │                  │ Return available │                  │                    │
  │                  │ time slots       │                  │                    │
  │                  │                  │                  │                    │
  │                  │ POST /reservations                  │                    │
  │                  │──────────────────────────────────────────────────────────►│
  │                  │                  │                  │                    │
  │                  │ Validate no      │                  │                    │
  │                  │ overlaps, create │                  │                    │
  │                  │ reservation      │                  │                    │
  │                  │◄──────────────────────────────────────────────────────────│
  │                  │ Return created   │                  │                    │
  │◄─────────────────│ reservation      │                  │                    │
  │ Return success   │                  │                  │                    │
  │                  │                  │                  │                    │
```

## Step-by-Step Flow:

1. **Client Request**: The client sends a POST request to `/reservations` with reservation details
2. **JWT Validation**: API Gateway validates the JWT token by calling Auth Service
3. **Resource Availability Check**: API Gateway queries Resource Service to check if the requested time slot is available
4. **Reservation Creation**: API Gateway forwards the request to Reservation Service
5. **Validation & Creation**: Reservation Service validates no overlaps exist and creates the reservation
6. **Response**: The created reservation is returned to the client through the API Gateway

## Alternative Flows:

- If JWT validation fails, the API Gateway returns a 401 Unauthorized error
- If the requested time slot is not available, the Reservation Service returns a 400 Bad Request error
- If there are overlapping reservations, the Reservation Service returns a 400 Bad Request error