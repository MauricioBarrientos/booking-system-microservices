import http from 'k6/http';
import { check, sleep } from 'k6';
import { SharedArray } from 'k6/data';

// Configuration for the load test
export const options = {
  stages: [
    { duration: '2m', target: 100 }, // Ramp up to 100 users over 2 minutes
    { duration: '5m', target: 100 }, // Stay at 100 users for 5 minutes
    { duration: '2m', target: 0 },   // Ramp down to 0 users over 2 minutes
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests must complete within 500ms
    http_req_failed: ['rate<0.01'],   // Error rate must be less than 1%
  },
};

// Shared array of test data
const testData = new SharedArray('test-data', function () {
  return [
    { name: 'User 1', email: 'user1@test.com', password: 'password123' },
    { name: 'User 2', email: 'user2@test.com', password: 'password123' },
    { name: 'User 3', email: 'user3@test.com', password: 'password123' },
    { name: 'User 4', email: 'user4@test.com', password: 'password123' },
    { name: 'User 5', email: 'user5@test.com', password: 'password123' },
    // Add more test users as needed
  ];
});

export default function () {
  // Select a random user from the test data
  const user = testData[Math.floor(Math.random() * testData.length)];
  
  const BASE_URL = 'http://localhost:3000'; // API Gateway URL
  
  // Register a new user
  const registerPayload = JSON.stringify({
    name: user.name,
    email: user.email,
    password: user.password,
  });
  
  const registerParams = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  
  const registerRes = http.post(`${BASE_URL}/auth/register`, registerPayload, registerParams);
  
  // Check if registration was successful
  const registrationSuccess = check(registerRes, {
    'Registration Status is 201': (r) => r.status === 201,
    'Access token exists': (r) => r.json('accessToken') !== undefined,
  });
  
  if (!registrationSuccess) {
    console.log(`Registration failed for ${user.email}: ${registerRes.body}`);
    return; // Skip the rest of the test for this iteration
  }
  
  const accessToken = registerRes.json('accessToken');
  
  // Login to get a fresh token (in case we need it)
  const loginPayload = JSON.stringify({
    email: user.email,
    password: user.password,
  });
  
  const loginRes = http.post(`${BASE_URL}/auth/login`, loginPayload, registerParams);
  
  const loginSuccess = check(loginRes, {
    'Login Status is 200': (r) => r.status === 200,
    'Login Access token exists': (r) => r.json('accessToken') !== undefined,
  });
  
  if (!loginSuccess) {
    console.log(`Login failed for ${user.email}: ${loginRes.body}`);
    return; // Skip the rest of the test for this iteration
  }
  
  const loginAccessToken = loginRes.json('accessToken');
  
  // Get available resources
  const authHeaders = {
    headers: {
      'Authorization': `Bearer ${loginAccessToken}`,
      'Content-Type': 'application/json',
    },
  };
  
  const resourcesRes = http.get(`${BASE_URL}/resources`, authHeaders);
  
  const resourcesSuccess = check(resourcesRes, {
    'Get Resources Status is 200': (r) => r.status === 200,
  });
  
  if (!resourcesSuccess) {
    console.log(`Get resources failed: ${resourcesRes.body}`);
    return; // Skip the rest of the test for this iteration
  }
  
  const resources = resourcesRes.json();
  if (resources.length === 0) {
    console.log('No resources available for booking');
    return; // Skip the rest of the test for this iteration
  }
  
  // Select a random resource
  const resource = resources[Math.floor(Math.random() * resources.length)];
  
  // Create a reservation
  const now = new Date();
  const startTime = new Date(now.getTime() + 2 * 60 * 60 * 1000); // 2 hours from now
  const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour duration
  
  const reservationPayload = JSON.stringify({
    resourceId: resource.id,
    startTime: startTime.toISOString(),
    endTime: endTime.toISOString(),
  });
  
  const reservationRes = http.post(
    `${BASE_URL}/reservations?userId=${user.email.split('@')[0]}`, 
    reservationPayload, 
    authHeaders
  );
  
  const reservationSuccess = check(reservationRes, {
    'Create Reservation Status is 201': (r) => r.status === 201,
  });
  
  if (!reservationSuccess) {
    console.log(`Create reservation failed: ${reservationRes.body}`);
  } else {
    const reservation = reservationRes.json();
    
    // Get user's reservations
    const myReservationsRes = http.get(
      `${BASE_URL}/reservations/my?userId=${user.email.split('@')[0]}`, 
      authHeaders
    );
    
    check(myReservationsRes, {
      'Get My Reservations Status is 200': (r) => r.status === 200,
    });
  }
  
  sleep(1); // Wait 1 second between iterations
}