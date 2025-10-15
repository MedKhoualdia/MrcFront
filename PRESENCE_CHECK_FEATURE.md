# Presence Check Feature

## Overview
Face Recognition Presence System for automated employee check-in/check-out using facial verification.

## Backend API Integration

### Controller: `FacePresenceController`
Base URL: `http://localhost:8080/api/presence`

#### Endpoints:

1. **POST `/scan`** - Face Scan for Check-in/Check-out
   - Request:
     ```json
     {
       "image": "base64_encoded_image",
       "employeeId": "EMP001",
       "deviceId": "web_terminal_001",
       "location": "office_entrance",
       "ipAddress": "192.168.1.100"
     }
     ```
   - Response (Success):
     ```json
     {
       "success": true,
       "verified": true,
       "message": "Check-in successful! Welcome.",
       "logType": "CHECK_IN",
       "employeeNumber": "EMP001",
       "employeeName": "John Doe",
       "timestamp": "2025-10-15T10:30:00",
       "confidence": 95.5,
       "presenceLogId": 123
     }
     ```
   - Auto-detects if it's check-in or check-out based on latest log

2. **GET `/status/{employeeId}`** - Get Employee Presence Status
   - Response:
     ```json
     {
       "success": true,
       "employeeNumber": "EMP001",
       "employeeName": "John Doe",
       "isCheckedIn": true,
       "lastCheckInTime": "2025-10-15T08:00:00",
       "lastCheckOutTime": null,
       "totalLogsToday": 1,
       "hasFaceRegistered": true
     }
     ```

## Frontend Implementation

### Files Created/Updated:

1. **Models** - `src/app/models/presence.model.ts`
   - `PresenceScanRequest`
   - `PresenceScanResponse`
   - `PresenceStatusResponse`
   - `PresenceErrorResponse`

2. **Service** - `src/app/services/presence.service.ts`
   - `scanFace()` - Scan face for presence logging
   - `getPresenceStatusByEmployeeNumber()` - Check employee status

3. **Component** - `src/app/pages/apps/presence-check/`
   - `presence-check.component.ts`
   - `presence-check.component.html`
   - `presence-check.component.scss`

### Features:

#### Tab 1: Scan Face
- Employee ID input
- WebRTC face capture with preview
- Real-time capture status feedback
- Automatic check-in/check-out detection
- Detailed scan result display:
  - Action (CHECK-IN/CHECK-OUT)
  - Employee name and number
  - Timestamp
  - Confidence score
  - Log ID

#### Tab 2: Check Status
- Employee ID lookup
- Current presence status (Checked In/Out)
- Last check-in time
- Last check-out time
- Total logs today
- Face registration status

### Navigation:
- Route: `/apps/presence-check`
- Menu: "Presence Check" with clock icon
- Located in sidebar under Apps section

## How It Works:

1. **Employee scans face:**
   - Enter Employee ID (e.g., "EMP001")
   - Click "Capture Face" to activate webcam
   - System captures face after 2 seconds
   - Click "Scan & Log Presence"

2. **Backend verifies:**
   - Compares captured face with registered face
   - If verified, determines action:
     - No log today → CHECK-IN
     - Last log was CHECK-IN → CHECK-OUT
     - Last log was CHECK-OUT → CHECK-IN
   - Creates presence log with timestamp

3. **Results displayed:**
   - Success message ("Check-in successful!" or "Check-out successful!")
   - Employee details
   - Confidence score
   - Timestamp

## Security Features:
- Face verification required (no manual check-in)
- Confidence score tracking
- Device ID logging
- Location tracking
- IP address logging

## Usage:
1. Navigate to **Presence Check** from sidebar
2. Use **Scan Face** tab for check-in/out
3. Use **Check Status** tab to verify employee status

## Testing:
- Ensure backend is running at `http://localhost:8080`
- Employee must have registered face first (via Employee Registration)
- Browser must allow camera access
- Test with employee ID format: "EMP001", "EMP12345", etc.
