# HR Presence Dashboard Feature

## Overview
Comprehensive HR dashboard for monitoring and analyzing employee presence/attendance with advanced filtering, statistics, and reporting capabilities.

## Backend API Integration

### Controller: `FacePresenceController`
Base URL: `http://localhost:8080/api/presence`

#### Endpoints:

1. **GET `/logs`** - Get All Presence Logs (HR)
   - Query Parameters:
     - `employeeId` (optional): Filter by employee number
     - `department` (optional): Filter by department
     - `startDate` (optional): Custom start date (YYYY-MM-DD)
     - `endDate` (optional): Custom end date (YYYY-MM-DD)
     - `period` (default: "today"): Predefined period (today, yesterday, week, month)
   
   - Response:
     ```json
     {
       "success": true,
       "logs": [...],
       "totalLogs": 150,
       "totalCheckIns": 75,
       "totalCheckOuts": 75,
       "uniqueEmployees": 25,
       "period": "today",
       "startDate": "2025-10-15T00:00:00",
       "endDate": "2025-10-15T23:59:59",
       "filters": {
         "employeeId": "all",
         "department": "all"
       }
     }
     ```

2. **GET `/logs/employee/{employeeId}`** - Get Employee Presence Logs
   - Path Parameter: `employeeId` (employee number)
   - Query Parameters:
     - `startDate` (optional): Custom start date
     - `endDate` (optional): Custom end date
     - `period` (default: "month"): Predefined period
   
   - Response:
     ```json
     {
       "success": true,
       "employeeNumber": "EMP001",
       "employeeName": "John Doe",
       "department": "Engineering",
       "logs": [...],
       "totalLogs": 20,
       "totalHours": 160.5,
       "period": "month",
       "startDate": "2025-09-15T00:00:00",
       "endDate": "2025-10-15T23:59:59"
     }
     ```

3. **GET `/summary/department`** - Get Department Summary
   - Query Parameters:
     - `startDate` (optional): Custom start date
     - `endDate` (optional): Custom end date
     - `period` (default: "today"): Predefined period
   
   - Response:
     ```json
     {
       "success": true,
       "departmentStats": {
         "Engineering": {
           "totalLogs": 50,
           "checkIns": 25,
           "checkOuts": 25,
           "uniqueEmployees": 10
         },
         "HR": {
           "totalLogs": 30,
           "checkIns": 15,
           "checkOuts": 15,
           "uniqueEmployees": 5
         }
       },
       "totalDepartments": 2,
       "period": "today",
       "startDate": "2025-10-15T00:00:00",
       "endDate": "2025-10-15T23:59:59"
     }
     ```

## Frontend Implementation

### Files Created/Updated:

1. **Models** - `src/app/models/presence.model.ts`
   - `PresenceLogDetail` - Individual log entry
   - `AllPresenceLogsResponse` - All logs response
   - `EmployeePresenceLogsResponse` - Employee-specific logs
   - `DepartmentStats` - Department statistics
   - `DepartmentSummaryResponse` - Department summary

2. **Service** - `src/app/services/presence.service.ts`
   - `getAllPresenceLogs()` - Get all logs with filters
   - `getEmployeePresenceLogs()` - Get employee-specific logs
   - `getDepartmentSummary()` - Get department statistics

3. **Component** - `src/app/pages/apps/hr-presence-dashboard/`
   - `hr-presence-dashboard.component.ts`
   - `hr-presence-dashboard.component.html`
   - `hr-presence-dashboard.component.scss`

### Features:

#### 1. **Statistics Dashboard**
- **Total Logs**: Overall count of presence logs
- **Check-ins**: Total check-in count
- **Check-outs**: Total check-out count
- **Unique Employees**: Number of employees with logs

#### 2. **Advanced Filters**
- **Period Selector**: 
  - Today
  - Yesterday
  - Last Week
  - Last Month
- **Employee ID**: Filter by specific employee
- **Department**: Filter by department
- **Custom Date Range**: Start and end date pickers
- **Actions**:
  - Apply Filters
  - Reset Filters
  - Export to CSV

#### 3. **Department Summary**
- Visual cards showing statistics per department:
  - Total Logs
  - Check-ins (green)
  - Check-outs (orange)
  - Unique Employees
- Auto-updated based on filters

#### 4. **Presence Logs Table**
- **Columns**:
  - Timestamp (sortable)
  - Employee ID (clickable - shows details)
  - Employee Name (sortable)
  - Department (badge)
  - Log Type (color-coded badge with icon)
  - Confidence (color-coded: green ≥90%, orange ≥70%, red <70%)
  - Location
  - Device ID
- **Features**:
  - Sortable columns
  - Pagination (10, 25, 50, 100 per page)
  - Responsive design

#### 5. **Employee Details Modal**
- Triggered by clicking employee ID in table
- Shows:
  - Employee Name, ID, Department
  - Total Logs count
  - Total Hours worked
  - Detailed logs table with:
    - Timestamp
    - Log Type
    - Confidence Score
    - Location

#### 6. **Export Functionality**
- Export filtered logs to CSV
- Includes all visible columns
- Filename: `presence-logs-{timestamp}.csv`

### UI/UX Highlights:

1. **Color Coding**:
   - Check-in: Green (#4caf50)
   - Check-out: Orange (#ff9800)
   - High Confidence (≥90%): Green
   - Medium Confidence (70-89%): Orange
   - Low Confidence (<70%): Red

2. **Visual Feedback**:
   - Loading spinner during data fetch
   - Empty state message when no data
   - Success/error snackbar notifications

3. **Responsive Design**:
   - Mobile-friendly layout
   - Collapsible filters
   - Horizontal scroll for table on small screens

### Navigation:
- Route: `/apps/hr-presence-dashboard`
- Menu: "HR Presence Dashboard" with chart-bar icon
- Located in sidebar under Apps section

## Usage Guide:

### 1. **View Today's Presence**
   - Navigate to HR Presence Dashboard
   - Default view shows today's logs
   - Review statistics at top

### 2. **Filter by Period**
   - Select period from dropdown (Today, Yesterday, Week, Month)
   - Click "Apply Filters"
   - Statistics and table update automatically

### 3. **Filter by Employee/Department**
   - Enter Employee ID (e.g., "EMP001")
   - OR enter Department name (e.g., "Engineering")
   - Click "Apply Filters"

### 4. **Custom Date Range**
   - Select Start Date
   - Select End Date
   - Click "Apply Filters"
   - View logs for specific period

### 5. **View Employee Details**
   - Click on any Employee ID in the table
   - Modal opens with detailed information
   - Shows total hours worked
   - Lists all logs for selected period

### 6. **Export Data**
   - Apply desired filters
   - Click "Export CSV" button
   - CSV file downloads automatically

### 7. **Sort and Paginate**
   - Click column headers to sort
   - Use pagination controls at bottom
   - Change page size as needed

## Integration with Existing System:

- Works alongside **Presence Check** page (employee-facing)
- **Presence Check**: For employees to scan face and check-in/out
- **HR Presence Dashboard**: For HR to monitor and analyze attendance

## Benefits:

1. **Real-time Monitoring**: View current attendance status
2. **Historical Analysis**: Review past attendance patterns
3. **Department Insights**: Compare attendance across departments
4. **Employee Tracking**: Detailed view of individual employee attendance
5. **Data Export**: Generate reports for payroll/compliance
6. **Audit Trail**: Full confidence scores and verification details

## Testing:

1. Ensure backend is running at `http://localhost:8080`
2. Navigate to `/apps/hr-presence-dashboard`
3. Test filters with different periods
4. Verify statistics update correctly
5. Test employee details modal
6. Export CSV and verify data
7. Test on mobile devices for responsiveness

## Future Enhancements:

- [ ] Charts/graphs for visual analytics
- [ ] Automated report scheduling
- [ ] Absence detection and alerts
- [ ] Integration with payroll system
- [ ] Real-time notifications for HR
- [ ] Advanced analytics (late arrivals, early departures)
- [ ] Geolocation mapping of check-ins
- [ ] Bulk actions (approve/reject)
