# Architecture Diagram Description

The booking system follows a microservices architecture pattern with the following components:

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Client Apps   │────│  API Gateway   │────│  Auth Service   │
│ (Web/Mobile)    │    │ (Port 3000)    │    │ (Port 3001)     │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌──────────────────┐    ┌─────────────────┐
                       │  User Service    │────│ Resource Service│
                       │ (Port 3002)      │    │ (Port 3003)     │
                       └──────────────────┘    └─────────────────┘
                              │
                              ▼
                       ┌──────────────────┐
                       │ Reservation      │
                       │ Service (Port    │
                       │ 3004)           │
                       └──────────────────┘
                              │
                              ▼
                       ┌──────────────────┐
                       │   PostgreSQL     │
                       │   Database       │
                       └──────────────────┘
```

## Component Descriptions:

1. **Client Apps**: Web and mobile applications that interact with the system
2. **API Gateway**: Single entry point that routes requests to appropriate services
3. **Auth Service**: Handles user registration, login, and JWT token management
4. **User Service**: Manages user profiles and account information
5. **Resource Service**: Handles resources (spaces, equipment) and their availability
6. **Reservation Service**: Manages booking creation, modification, and cancellation
7. **PostgreSQL Database**: Centralized database storing all system data

## Communication Flow:
- Client apps communicate exclusively through the API Gateway
- API Gateway forwards requests to appropriate microservices
- Services communicate with each other via HTTP requests when needed
- All services share a common PostgreSQL database (though in a production environment, each service might have its own database)