# Dummy Data for Testing

## Sample Users
- Name: John Doe, Email: john.doe@example.com, Password: password123
- Name: Jane Smith, Email: jane.smith@example.com, Password: password123
- Name: Admin User, Email: admin@example.com, Password: admin123, Role: admin

## Sample Resources
1. Conference Room A
   - Type: Meeting Room
   - Capacity: 10
   - Location: Floor 1, Building A
   - Available: Mon-Fri, 9AM-6PM

2. Projector Room B
   - Type: Equipment
   - Capacity: 20
   - Location: Floor 2, Building B
   - Available: Mon-Fri, 8AM-8PM

3. Training Room C
   - Type: Classroom
   - Capacity: 30
   - Location: Floor 3, Building A
   - Available: Mon-Fri, 9AM-5PM

## Sample Time Slots (Next 7 Days)
For each resource, time slots are available in 1-hour increments:
- Monday to Friday: 9:00 AM - 6:00 PM
- Saturday: 10:00 AM - 4:00 PM
- Sunday: Closed

## Sample Reservations
- User: John Doe, Resource: Conference Room A, Time: Tomorrow 10:00 AM - 11:00 AM
- User: Jane Smith, Resource: Training Room C, Time: Next Monday 2:00 PM - 4:00 PM
- User: John Doe, Resource: Projector Room B, Time: This Friday 3:00 PM - 5:00 PM

## API Test Scenarios
1. Register a new user
   - POST /auth/register with user details
   - Verify JWT token is returned

2. Login with existing user
   - POST /auth/login with credentials
   - Verify access and refresh tokens

3. View available resources
   - GET /resources
   - Verify list of resources with time slots

4. Create a reservation
   - POST /reservations with valid time slot
   - Verify reservation is created

5. Cancel a reservation
   - DELETE /reservations/{id}
   - Verify reservation status is cancelled