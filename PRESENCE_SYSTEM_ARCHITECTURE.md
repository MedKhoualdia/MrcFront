# Presence Management System - Complete Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                    PRESENCE MANAGEMENT SYSTEM                        │
└─────────────────────────────────────────────────────────────────────┘

┌──────────────────────────┐     ┌──────────────────────────────────┐
│   EMPLOYEE FACING        │     │        HR FACING                 │
│   (Self-Service)         │     │        (Management)              │
├──────────────────────────┤     ├──────────────────────────────────┤
│                          │     │                                  │
│  📱 Presence Check       │     │  📊 HR Presence Dashboard        │
│  /apps/presence-check    │     │  /apps/hr-presence-dashboard     │
│                          │     │                                  │
│  Features:               │     │  Features:                       │
│  • Face Scan             │     │  • View All Logs                 │
│  • Check-in/Check-out    │     │  • Filter by Employee/Dept       │
│  • View Personal Status  │     │  • Department Statistics         │
│  • Real-time Feedback    │     │  • Employee Details              │
│                          │     │  • Export to CSV                 │
│                          │     │  • Date Range Filters            │
└──────────────────────────┘     └──────────────────────────────────┘
           │                                    │
           │                                    │
           └────────────┬───────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  BACKEND API CONTROLLER       │
        │  FacePresenceController       │
        │  /api/presence                │
        ├───────────────────────────────┤
        │                               │
        │  POST /scan                   │  ← Employee Check-in/out
        │  GET /status/{employeeId}     │  ← Check Status
        │  GET /logs                    │  ← HR: All Logs
        │  GET /logs/employee/{id}      │  ← HR: Employee Logs
        │  GET /summary/department      │  ← HR: Dept Summary
        │                               │
        └───────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────┐
        │  FACE RECOGNITION SERVICE     │
        │  + PresenceLog Repository     │
        │  + Employee Repository        │
        └───────────────────────────────┘
```

## Data Flow

### Employee Check-in/Check-out Flow:
```
Employee
   │
   ├─> Enters Employee ID
   ├─> Captures Face (WebRTC)
   ├─> POST /api/presence/scan
   │   {
   │     "employeeId": "EMP001",
   │     "image": "base64...",
   │     "deviceId": "web_terminal_001",
   │     "location": "office_entrance"
   │   }
   │
   ▼
Backend Verifies Face
   │
   ├─> Finds Last Log Today
   ├─> Determines Action (Check-in/Check-out)
   ├─> Creates PresenceLog Entry
   │
   ▼
Response to Employee
   {
     "logType": "CHECK_IN",
     "message": "Check-in successful!",
     "confidence": 95.5,
     "timestamp": "2025-10-15T08:00:00"
   }
```

### HR Dashboard View Flow:
```
HR Manager
   │
   ├─> Selects Filters
   │   • Period: Today/Week/Month
   │   • Employee ID (optional)
   │   • Department (optional)
   │   • Custom Date Range
   │
   ├─> GET /api/presence/logs?period=today&department=Engineering
   │
   ▼
Backend Processes
   │
   ├─> Fetches Logs from DB
   ├─> Applies Filters
   ├─> Calculates Statistics
   │   • Total Logs
   │   • Check-ins/Check-outs
   │   • Unique Employees
   │
   ▼
Dashboard Updates
   {
     "logs": [...],
     "totalLogs": 50,
     "totalCheckIns": 25,
     "totalCheckOuts": 25,
     "uniqueEmployees": 10
   }
```

## Component Breakdown

### 1. Presence Check Component
**Purpose**: Employee self-service check-in/out
**Location**: `/apps/presence-check`

**Tab 1: Scan Face**
- Employee ID input
- Face capture button
- Real-time status
- Scan result display

**Tab 2: Check Status**
- Employee ID lookup
- Current status (Checked In/Out)
- Today's logs summary

### 2. HR Presence Dashboard Component
**Purpose**: HR monitoring and analytics
**Location**: `/apps/hr-presence-dashboard`

**Statistics Cards**
- Total Logs
- Total Check-ins
- Total Check-outs
- Unique Employees

**Filters Section**
- Period selector
- Employee ID filter
- Department filter
- Custom date range
- Apply/Reset buttons
- Export CSV

**Department Summary**
- Grid of department cards
- Per-department statistics

**Presence Logs Table**
- Sortable columns
- Pagination
- Clickable employee IDs
- Color-coded badges

**Employee Details Modal**
- Triggered by clicking employee ID
- Shows detailed logs
- Calculates total hours

## API Endpoints Summary

| Endpoint | Method | Used By | Purpose |
|----------|--------|---------|---------|
| `/scan` | POST | Employee | Face scan for check-in/out |
| `/status/{employeeId}` | GET | Employee | Check current status |
| `/logs` | GET | HR | Get all logs with filters |
| `/logs/employee/{id}` | GET | HR | Get employee-specific logs |
| `/summary/department` | GET | HR | Get department statistics |

## Models & Interfaces

### Employee-Facing:
- `PresenceScanRequest`
- `PresenceScanResponse`
- `PresenceStatusResponse`

### HR-Facing:
- `PresenceLogDetail`
- `AllPresenceLogsResponse`
- `EmployeePresenceLogsResponse`
- `DepartmentStats`
- `DepartmentSummaryResponse`

## Navigation Structure

```
Sidebar Menu
├── HR CV Management
├── AI Recruitment
├── Employee Registration
├── Biometric Verification
├── Presence Check            ← Employee facing
├── HR Presence Dashboard     ← HR facing
└── HR Subscriptions
```

## Key Features Comparison

| Feature | Presence Check | HR Presence Dashboard |
|---------|---------------|----------------------|
| Target User | Employees | HR Managers |
| Primary Action | Check-in/out | Monitor & Analyze |
| Face Capture | ✅ Yes | ❌ No |
| View All Logs | ❌ No | ✅ Yes |
| Filters | ❌ No | ✅ Advanced |
| Export | ❌ No | ✅ CSV |
| Statistics | ❌ No | ✅ Yes |
| Department View | ❌ No | ✅ Yes |
| Employee Details | Personal only | All employees |

## Security & Validation

✅ Face recognition required (no manual check-in)
✅ Confidence score tracking (display & log)
✅ Device ID logging
✅ Location tracking
✅ IP address logging
✅ Timestamp verification
✅ Automatic check-in/check-out detection

## Complete Workflow Example

1. **Morning - Employee Arrives**
   - Opens Presence Check page
   - Enters Employee ID: "EMP001"
   - Captures face
   - System verifies → **CHECK-IN**
   - Confidence: 96.5%
   - Timestamp: 2025-10-15 08:00:00

2. **Mid-Day - HR Checks Attendance**
   - Opens HR Presence Dashboard
   - Views "Today" statistics
   - Sees 25 employees checked in
   - Filters by "Engineering" department
   - Reviews check-in times

3. **Evening - Employee Leaves**
   - Opens Presence Check page
   - Enters Employee ID: "EMP001"
   - Captures face
   - System verifies → **CHECK-OUT**
   - Confidence: 95.2%
   - Timestamp: 2025-10-15 17:30:00

4. **End of Day - HR Reviews**
   - Opens HR Presence Dashboard
   - Clicks employee "EMP001"
   - Views detailed logs:
     - Check-in: 08:00:00
     - Check-out: 17:30:00
     - Total Hours: 9.5h
   - Exports daily report to CSV

## Technology Stack

**Frontend:**
- Angular 17+ (Standalone Components)
- Material Design
- Reactive Forms
- RxJS
- WebRTC (Face Capture)

**Backend:**
- Spring Boot
- Face Recognition Service
- PostgreSQL/MySQL
- REST API

**Integration:**
- HTTP Client
- Observable patterns
- Error handling
- Loading states
