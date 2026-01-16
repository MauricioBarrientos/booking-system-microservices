# UML Class Diagram Description

## Domain Classes

```
┌─────────────────────────┐
│          User           │
├─────────────────────────┤
│ - id: string            │
│ - name: string          │
│ - email: string         │
│ - passwordHash: string  │
│ - role: UserRole        │
├─────────────────────────┤
│ + validatePassword()    │
└─────────────────────────┘
              │ 1
              │
              │ *
┌─────────────────────────┐
│      Reservation        │
├─────────────────────────┤
│ - id: string            │
│ - userId: string        │
│ - resourceId: string    │
│ - startTime: Date       │
│ - endTime: Date         │
│ - status: ReservationStatus │
├─────────────────────────┤
│ + isValid()             │
│ + canBeCancelled()      │
└─────────────────────────┘
              │ 1
              │
              │ *
┌─────────────────────────┐
│        Resource         │
├─────────────────────────┤
│ - id: string            │
│ - name: string          │
│ - type: string          │
│ - capacity: number      │
│ - location: string      │
├─────────────────────────┤
│ + isAvailable()         │
└─────────────────────────┘
              │ 1
              │
              │ *
┌─────────────────────────┐
│       TimeSlot          │
├─────────────────────────┤
│ - id: string            │
│ - resourceId: string    │
│ - startTime: Date       │
│ - endTime: Date         │
│ - isAvailable: boolean  │
├─────────────────────────┤
│ + overlapsWith()        │
└─────────────────────────┘
```

## Enumerations

```
┌─────────────────────────┐
│        UserRole         │
├─────────────────────────┤
│ USER                    │
│ ADMIN                   │
└─────────────────────────┘

┌─────────────────────────┐
│    ReservationStatus    │
├─────────────────────────┤
│ PENDING                 │
│ CONFIRMED               │
│ CANCELLED               │
└─────────────────────────┘
```

## Relationships:

- A `User` can have many `Reservation`s (1 to *)
- A `Reservation` belongs to one `User` and one `Resource` (1 to 1 for each)
- A `Resource` can have many `TimeSlot`s and `Reservation`s (1 to *)
- A `TimeSlot` belongs to one `Resource` (1 to 1)

## Key Business Rules:

1. A user can only cancel their own reservations
2. Reservations can only be cancelled at least 2 hours before the start time
3. Resources cannot be double-booked (no overlapping reservations)
4. Time slots represent availability windows for resources