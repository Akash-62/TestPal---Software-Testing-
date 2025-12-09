# Test Case Example: Login Failure

**Case ID**: TC-001  
**Date**: 2025-11-26  
**Tester**: John Doe  
**Priority**: P0  
**Environment**: Chrome 120, Production, Windows 11

---

## Test Description

**Feature Under Test**: User Login  
**Test Type**: Functional

---

## Test Scenario

### Expected Behavior
User should be able to log in with valid credentials and be redirected to the dashboard.

### Actual Behavior
Login fails with an error message and user is not authenticated.

### Reproduction Steps
1. Precondition: User has valid credentials (username: test@example.com, password: Test123!)
2. Step 1: Navigate to https://example.com/login
3. Step 2: Enter username "test@example.com" in the email field
4. Step 3: Enter password "Test123!" in the password field
5. Step 4: Click the "Login" button
6. Expected Result: User is authenticated and redirected to /dashboard
7. Actual Result: Error "Cannot read property 'token' of undefined" is thrown, login fails

### Reproduction Consistency
100% - Fails every time

---

## Artifacts

### Error Messages
```
Uncaught TypeError: Cannot read property 'token' of undefined
    at AuthService.login (auth.service.js:45)
```

### Stack Trace
```
TypeError: Cannot read property 'token' of undefined
    at AuthService.login (auth.service.js:45:23)
    at LoginComponent.handleLogin (login.component.js:78:15)
    at HTMLButtonElement.<anonymous> (login.component.js:12:8)
```

### Source Code (if applicable)
```javascript
// auth.service.js:45
async login(credentials) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  
  const data = await response.json();
  const token = response.token; // LINE 45 - ERROR HERE
  localStorage.setItem('authToken', token);
  return token;
}
```

### API Request/Response (if applicable)
```json
// Request
POST /api/auth/login
{
  "email": "test@example.com",
  "password": "Test123!"
}

// Response (200 OK)
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 123,
      "email": "test@example.com",
      "name": "Test User"
    }
  }
}
```

### Screenshots/Videos
[Browser shows error modal: "An unexpected error occurred"]

### Logs
```
[2025-11-26 14:08:07] INFO: Login attempt for user test@example.com
[2025-11-26 14:08:07] ERROR: Uncaught exception in AuthService
[2025-11-26 14:08:07] ERROR: TypeError: Cannot read property 'token' of undefined
```

### Browser Console
```
auth.service.js:45 Uncaught TypeError: Cannot read property 'token' of undefined
login.component.js:78 Login failed
```

### Network Activity
```
Request URL: https://example.com/api/auth/login
Request Method: POST
Status Code: 200 OK
Response Headers:
  Content-Type: application/json
  Content-Length: 256
Response Body: {"success":true,"data":{"token":"eyJ...","user":{...}}}
```

---

## Environment Details

**Operating System**: Windows 11 Pro (Build 22621)  
**Browser**: Chrome 120.0.6099.109 (Official Build) (64-bit)  
**Device**: Desktop PC  
**Screen Resolution**: 1920x1080  
**Framework/Library Versions**: 
- React 18.2.0
- Node 20.10.0
- Express 4.18.2

---

## Additional Context

### Recent Changes
- API response format was changed 2 days ago to wrap data in a "data" object
- Frontend AuthService was not updated to match new API contract

### Related Issues
- Similar data access pattern exists in ProfileService and SettingsService
- May need to audit all API-consuming services

### User Impact
- 100% of users cannot log in
- Production is effectively down for all users
- Critical business impact

### Attempted Solutions
- Cleared browser cache - no effect
- Tried different browsers - same error
- Checked API logs - API is returning data correctly
- Issue appears to be frontend code not matching API contract

---

## TESTPAL Instructions

**Analysis Focus**: Root cause of incorrect property access, API contract mismatch

**Confidence Threshold**: 0.80

**Requested Output**:
- [x] Executive Summary
- [x] Human Explanation
- [x] Technical Deep Dive
- [x] Structured JSON Report
- [x] Suggested Fix with Code Patch
- [x] Regression Test Recommendations

**Additional Notes**: 
This is a critical P0 issue affecting production. Need immediate fix recommendation.
API contract appears to have changed - response.token should be response.data.token.
Please also suggest how to prevent similar API contract mismatches in the future.
