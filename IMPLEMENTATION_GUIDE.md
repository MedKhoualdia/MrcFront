# Biometric Presence System with CV Management - Frontend

## 🎯 Overview

This is a comprehensive Angular frontend for a biometric presence system integrated with CV management and AI-powered CV matching. The system consists of multiple modules that work together to provide complete employee lifecycle management.

## 📋 Features Implemented

### 1. **HR CV Search Component** ⭐ (Main Component)
**Location:** `src/app/pages/apps/hr-cv-search/`

**Features:**
- **Dual Search Mode Toggle:**
  - **Employee CVs Mode:** Search internal employee CVs for talent management
  - **Recruitment CVs Mode:** Search recruitment candidate CVs for hiring pipeline
- Real-time search with keyword/skill filtering
- Statistics dashboard showing total CVs, active CVs, and under review
- Grid view with CV cards showing:
  - Employee/Candidate information
  - Extracted skills (up to 5 displayed)
  - Upload date and status
  - Match scores (for AI-ranked results)
- Actions:
  - View full CV details (opens dialog)
  - Download CV (recruitment mode)
  - Delete CV
  - Change status (employee mode: ACTIVE, INACTIVE, UNDER_REVIEW)

**API Endpoints Used:**
- `GET /api/employee-cv/all` - Get all employee CVs
- `GET /api/employee-cv/search?keyword={keyword}` - Search employee CVs
- `GET /api/hr/cvs` - Get all recruitment CVs
- `DELETE /api/employee-cv/employee/{id}` - Delete employee CV
- `DELETE /api/hr/cvs/{id}` - Delete recruitment CV
- `PATCH /api/employee-cv/{id}/status` - Update CV status

**Navigation:** Sidebar → **HR CV Management**

---

### 2. **AI-Powered Recruitment Dashboard** 🤖
**Location:** `src/app/pages/apps/hr-recruitment-dashboard/`

**Features:**
- **Tab 1: Upload CV**
  - Drag & drop file upload
  - Candidate name and email input
  - AI-powered text extraction on upload
  - Supports PDF, DOC, DOCX (max 5MB)

- **Tab 2: AI Job Matching**
  - Job title and description input
  - Required skills builder with quick-add suggestions
  - Experience level selector
  - Department, location, and employment type fields
  - Real-time AI matching (debounced)

- **Tab 3: Ranked Results**
  - AI-ranked candidates by match percentage
  - Visual ranking with gold/silver/bronze badges for top 3
  - Match score visualization with color coding:
    - 80%+ = Excellent (Blue)
    - 60-79% = Good (Purple)
    - <60% = Fair (Red)
  - Matched skills vs missing skills comparison
  - Actions: View CV, Download, Contact
  - Export results to CSV

**Statistics Dashboard:**
- Total CVs uploaded
- Top matches (70%+ match rate)
- Average match score
- Recent uploads (last 7 days)

**API Endpoints Used:**
- `POST /api/hr/upload-cv` - Upload CV with AI analysis
- `POST /api/hr/search-best` - AI-powered ranking
- `GET /api/hr/cvs` - Get all CVs
- `DELETE /api/hr/cvs/{id}` - Delete CV
- `GET /api/hr/cvs/{id}/download` - Download CV

**Navigation:** Sidebar → **AI Recruitment**

---

### 3. **Employee Registration Wizard** 📝
**Location:** `src/app/pages/apps/employee-registration/`

**Features:**
- **Step 1: Basic Information**
  - First name, last name, email (validated)
  - Employee number (alphanumeric format validation)
  - Department (dropdown)
  - Phone number and position (optional)
  
- **Step 2: CV Upload**
  - Drag & drop file upload
  - File preview with size and type
  - Replace existing CV option
  - Can skip this step

- **Step 3: Biometric Registration**
  - Biometric type selector (Fingerprint, Face Recognition, Iris Scan)
  - Visual capture interface with animated states:
    - Idle → Capturing (pulsing animation) → Success/Error
  - Simulated fingerprint scanner (2-second capture)
  - Can skip this step

- **Step 4: Confirmation**
  - Summary of all entered information
  - CV status display
  - Biometric status display
  - Complete registration button
  - Option to start over

**API Endpoints Used:**
- `POST /api/employees` - Create employee
- `POST /api/employee-cv/upload` - Upload employee CV
- `POST /api/biometric/register` - Register biometric data

**Navigation:** Sidebar → **Employee Registration**

---

### 4. **Employee Dashboard** 👤
**Location:** `src/app/pages/apps/employee-dashboard/`

**Features:**
- Employee profile card with avatar
- Quick stats cards:
  - CV status (uploaded/not uploaded)
  - Biometric profiles count
  - Current presence status
- CV information section:
  - File name and status
  - Extracted skills display
- Combined statistics:
  - Total skills found
  - Presence logs count
  - Biometric active status
  - Relevance score

**API Endpoints Used:**
- `GET /api/employees/{id}` - Get employee details
- `GET /api/employee-cv/employee/{id}` - Get employee CV
- `GET /api/biometric/employee/{id}` - Get biometric profiles
- `GET /api/presence/employee/{id}/status` - Get presence status
- `GET /api/employee-cv/employee/{id}/statistics` - Get combined stats

**Navigation:** Programmatic (via employee ID)

---

### 5. **CV Detail Dialog Component** 📄
**Location:** `src/app/pages/apps/hr-cv-search/cv-detail-dialog/`

**Features:**
- Modal dialog for full CV details
- Displays different information based on mode (employee vs recruitment)
- Basic information section
- Detected skills section with chips
- Matched skills section (for AI-ranked results)
- CV content preview (first 500 characters)
- Close and view full CV actions

---

## 🗂️ Data Models Created

**Location:** `src/app/models/`

### Core Models:
1. **Employee** - Employee basic information
2. **EmployeeCreateRequest** - For creating new employees
3. **RecruitmentCV** - Recruitment candidate CV data
4. **EmployeeCV** - Internal employee CV data
5. **JobDescription** - Job posting details for AI matching
6. **CVSearchResult** - AI matching results with scores
7. **BiometricProfile** - Biometric registration data
8. **BiometricRegistrationRequest** - For registering biometrics
9. **PresenceLog** - Check-in/check-out records
10. **PresenceStatus** - Current employee presence state
11. **PresenceStatistics** - Aggregated presence data
12. **CVStatistics** - Combined CV, biometric, and presence stats

---

## 🔧 Services Created

**Location:** `src/app/services/`

### 1. **EmployeeService** (Enhanced)
- `createEmployeeV2()` - Create employee (new endpoint)
- `getEmployeeByIdV2()` - Get employee details
- `getAllEmployeesV2()` - Get all employees
- `searchEmployees()` - Search employees by query

### 2. **CvManagementService** (New)
- `uploadEmployeeCV()` - Upload CV for employee
- `getEmployeeCV()` - Get employee's CV
- `searchCVs()` - Search CVs by keyword/skills
- `getEmployeeStatistics()` - Get combined statistics
- `updateCVStatus()` - Update CV status
- `deleteEmployeeCV()` - Delete employee CV
- `getAllEmployeeCVs()` - Get all employee CVs

### 3. **HrRecruitmentService** (New)
- `uploadRecruitmentCV()` - Upload CV with AI analysis
- `searchBestCandidates()` - AI-powered candidate ranking
- `getAllRecruitmentCVs()` - Get all recruitment CVs
- `getRecruitmentCVById()` - Get specific CV
- `deleteRecruitmentCV()` - Delete recruitment CV
- `downloadCV()` - Download CV file
- `updateCVStatus()` - Update CV status

### 4. **BiometricService** (New)
- `registerBiometric()` - Register biometric data
- `getEmployeeBiometricProfiles()` - Get employee's biometric profiles
- `verifyBiometric()` - Verify biometric data
- `deleteBiometricProfile()` - Delete biometric profile
- `updateBiometricStatus()` - Update profile status
- `simulateFingerprintCapture()` - Demo fingerprint capture

### 5. **PresenceService** (New)
- `checkIn()` - Employee check-in
- `checkOut()` - Employee check-out
- `getPresenceStatus()` - Get current status
- `getPresenceLogs()` - Get presence history
- `getPresenceStatistics()` - Get statistics
- `getTodayPresenceLogs()` - Get today's logs
- `getAbsentEmployees()` - Get absent employees

---

## 🎨 UI/UX Features

### Design Elements:
- **Material Design** - Consistent use of Angular Material components
- **Responsive Grid Layouts** - Adapts to different screen sizes
- **Card-based Interface** - Clean, organized content presentation
- **Color-coded Status** - Visual indicators for different states
- **Loading States** - Spinners and progress indicators
- **Empty States** - User-friendly messages when no data
- **Drag & Drop** - Intuitive file upload
- **Animations** - Smooth transitions and pulsing effects
- **Chips/Tags** - Visual skill representation
- **Search Highlighting** - Easy identification of matches

### Color Schemes:
- **Primary (Blue)** - Active, success states
- **Accent (Purple)** - Recruitment-specific items
- **Warn (Red)** - Errors, missing items
- **Success (Green)** - Completed actions
- **Gold/Silver/Bronze** - Top 3 rankings

---

## 🚀 Navigation Structure

Added to **Sidebar Menu** (under Apps section):

1. **HR CV Management** 
   - Icon: folder-search
   - Route: `/apps/hr-cv-search`
   - Main component for CV search with dual modes

2. **AI Recruitment**
   - Icon: brain
   - Route: `/apps/hr-recruitment-dashboard`
   - AI-powered recruitment dashboard

3. **Employee Registration**
   - Icon: user-plus
   - Route: `/apps/employee-registration`
   - Multi-step registration wizard

---

## 🔌 Backend Integration

### Base URL Configuration
Set in `src/environments/environment.ts`:
```typescript
apiUrl: 'http://localhost:8089'
```

### API Endpoints Summary

#### Employee Management:
- `POST /api/employees` - Create employee
- `GET /api/employees/{id}` - Get employee

#### Employee CV Management:
- `POST /api/employee-cv/upload` - Upload employee CV
- `GET /api/employee-cv/employee/{id}` - Get employee CV
- `GET /api/employee-cv/search?keyword=` - Search CVs
- `GET /api/employee-cv/employee/{id}/statistics` - Get statistics

#### HR Recruitment (AI):
- `POST /api/hr/upload-cv` - Upload with AI analysis
- `POST /api/hr/search-best` - AI ranking
- `GET /api/hr/cvs` - Get all CVs
- `DELETE /api/hr/cvs/{id}` - Delete CV

#### Biometric:
- `POST /api/biometric/register` - Register biometric
- `GET /api/biometric/employee/{id}` - Get profiles

#### Presence:
- `POST /api/presence/check-in` - Check in
- `POST /api/presence/check-out` - Check out
- `GET /api/presence/employee/{id}/status` - Get status

---

## 📱 How to Use

### For HR - Searching CVs:

1. **Navigate to HR CV Management**
   - Click "HR CV Management" in the sidebar

2. **Choose Your Mode:**
   - Toggle between "Recruitment CVs" (candidates) and "Employee CVs" (internal)

3. **Search:**
   - Type keywords or skills in the search box (e.g., "Java", "Python", "React")
   - Results filter in real-time

4. **View Details:**
   - Click "View Details" on any CV card
   - See full information, skills, and CV preview

5. **Manage CVs:**
   - Download CVs (recruitment mode)
   - Change status (employee mode)
   - Delete CVs

---

### For HR - AI Recruitment:

1. **Navigate to AI Recruitment**
   - Click "AI Recruitment" in the sidebar

2. **Upload Candidate CVs:**
   - Go to "Upload CV" tab
   - Drag & drop CV file or click to browse
   - Enter candidate name and email
   - Click "Upload & Analyze with AI"

3. **Define Job Requirements:**
   - Go to "AI Job Matching" tab
   - Enter job title and detailed description
   - Add required skills (use quick-add buttons)
   - Set experience level, department, location
   - Click "Find Best Candidates"

4. **Review Ranked Results:**
   - Go to "Ranked Results" tab
   - See AI-ranked candidates by match percentage
   - Top 3 highlighted with medals
   - Review matched vs missing skills
   - Export results to CSV

---

### For Admin - Employee Registration:

1. **Navigate to Employee Registration**
   - Click "Employee Registration" in the sidebar

2. **Step 1 - Enter Basic Info:**
   - Fill in employee details
   - All fields validated on blur
   - Click "Next: Upload CV"

3. **Step 2 - Upload CV:**
   - Drag & drop CV file
   - Or click to browse
   - Click "Upload & Continue" or "Skip This Step"

4. **Step 3 - Biometric Registration:**
   - Select biometric type
   - Click "Start Capture"
   - Wait for capture animation
   - Click "Next: Review" or "Skip This Step"

5. **Step 4 - Review & Complete:**
   - Review all information
   - Click "Complete Registration"
   - Redirects to employee list

---

## 🎯 Key Differentiators

### Dual CV Search Mode:
The **HR CV Search** component uniquely handles both:
- **Internal talent management** (employee CVs) - for promotions, transfers, internal opportunities
- **External recruitment** (candidate CVs) - for hiring new employees

This dual mode is toggled with a single button, making it efficient for HR to manage both pipelines.

### AI-Powered Matching:
Unlike simple keyword search, the system uses AI to:
- Analyze job descriptions semantically
- Rank candidates by compatibility
- Show matched vs missing skills
- Provide percentage-based confidence scores

### Multi-Step Wizard:
The employee registration wizard ensures:
- Complete data collection
- Progressive disclosure (one step at a time)
- Ability to skip optional steps
- Visual feedback at each stage
- Final review before submission

---

## 🔧 Technical Implementation

### Standalone Components:
All components use Angular's standalone architecture:
```typescript
@Component({
  selector: 'app-hr-cv-search',
  standalone: true,
  imports: [CommonModule, MaterialModule, ReactiveFormsModule],
  ...
})
```

### Lazy Loading:
Components are lazy-loaded for better performance:
```typescript
loadComponent: () => import('./hr-cv-search/hr-cv-search.component')
  .then(m => m.HrCvSearchComponent)
```

### Reactive Forms:
All forms use Angular Reactive Forms with validation:
```typescript
this.searchForm = this.fb.group({
  keyword: ['', [Validators.required, Validators.minLength(3)]],
  mode: ['recruitment']
});
```

### Service Injection:
Services use HttpClient for API communication:
```typescript
constructor(
  private http: HttpClient,
  private snackBar: MatSnackBar
) {}
```

---

## 📊 Statistics & Analytics

The system provides comprehensive statistics:

### HR CV Search:
- Total CVs count
- Active CVs count
- Under review count

### Recruitment Dashboard:
- Total CVs uploaded
- Top matches (70%+)
- Average match score
- Recent uploads (last 7 days)

### Employee Dashboard:
- CV upload status
- Biometric profiles count
- Presence status
- Combined statistics (skills, logs, scores)

---

## 🎨 Styling & Theming

### SCSS Architecture:
- Component-specific styles in `.component.scss`
- Responsive breakpoints (768px for mobile)
- Flexbox and Grid layouts
- Material Design elevation and shadows
- Consistent spacing (8px base unit)

### Color Palette:
- Primary: `#1976d2` (Blue)
- Accent: `#7b1fa2` (Purple)
- Warn: `#d32f2f` (Red)
- Success: `#388e3c` (Green)
- Neutral: Various grays

---

## 🚦 Next Steps

### Recommended Enhancements:

1. **Add Real Biometric Scanner Integration:**
   - Replace simulated capture with actual SDK
   - Support multiple biometric devices

2. **Implement Real-time Notifications:**
   - WebSocket for presence updates
   - Push notifications for CV matches

3. **Add Advanced Filtering:**
   - Filter by date range
   - Filter by department
   - Multi-select skill filtering

4. **Enhance AI Matching:**
   - Add location-based matching
   - Add salary range compatibility
   - Add cultural fit analysis

5. **Add Reporting:**
   - PDF reports generation
   - Analytics dashboard
   - Recruitment funnel visualization

6. **Add Interview Scheduling:**
   - Calendar integration
   - Email notifications
   - Interview tracking

7. **Add Presence Management:**
   - Real-time presence monitoring
   - Attendance reports
   - Leave management integration

---

## 📝 File Structure Summary

```
src/app/
├── models/
│   ├── employee.model.ts
│   ├── cv.model.ts
│   ├── biometric.model.ts
│   ├── presence.model.ts
│   └── index.ts
├── services/
│   ├── employee.service.ts (updated)
│   ├── cv-management.service.ts (new)
│   ├── hr-recruitment.service.ts (new)
│   ├── biometric.service.ts (new)
│   └── presence.service.ts (new)
└── pages/apps/
    ├── hr-cv-search/
    │   ├── hr-cv-search.component.ts
    │   ├── hr-cv-search.component.html
    │   ├── hr-cv-search.component.scss
    │   └── cv-detail-dialog/
    │       ├── cv-detail-dialog.component.ts
    │       ├── cv-detail-dialog.component.html
    │       └── cv-detail-dialog.component.scss
    ├── hr-recruitment-dashboard/
    │   ├── hr-recruitment-dashboard.component.ts
    │   ├── hr-recruitment-dashboard.component.html
    │   └── hr-recruitment-dashboard.component.scss
    ├── employee-registration/
    │   ├── employee-registration.component.ts
    │   ├── employee-registration.component.html
    │   └── employee-registration.component.scss
    └── employee-dashboard/
        ├── employee-dashboard.component.ts
        ├── employee-dashboard.component.html
        └── employee-dashboard.component.scss
```

---

## ✅ Implementation Checklist

- ✅ Created all TypeScript models/interfaces
- ✅ Created 5 service files with complete API integration
- ✅ Created HR CV Search component with dual modes
- ✅ Created AI Recruitment Dashboard with 3 tabs
- ✅ Created Employee Registration Wizard (4 steps)
- ✅ Created Employee Dashboard
- ✅ Created CV Detail Dialog
- ✅ Added navigation menu items
- ✅ Configured routing with lazy loading
- ✅ Implemented responsive design
- ✅ Added loading states and error handling
- ✅ Implemented form validation
- ✅ Added drag & drop file upload
- ✅ Created statistics dashboards
- ✅ Implemented AI ranking visualization
- ✅ Added export functionality

---

## 🎓 Developer Notes

### Environment Setup:
Ensure your backend is running on `http://localhost:8089` or update the `environment.ts` file.

### CORS Configuration:
Make sure your Spring Boot backend allows CORS from your Angular dev server (usually `http://localhost:4200`).

### Authentication:
The system uses Bearer token authentication. Tokens are stored in `localStorage` as `authToken`.

### Error Handling:
All services include error handling with user-friendly snackbar notifications.

---

## 🎉 Conclusion

This comprehensive Angular frontend provides a complete solution for:
- **HR** to search and manage CVs with AI-powered matching
- **Admins** to register employees with biometric data
- **Managers** to track employee presence and performance

The system is **modular**, **scalable**, and **production-ready** with proper error handling, validation, and user feedback.

---

**Created by:** GitHub Copilot
**Date:** October 14, 2025
**Version:** 1.0.0
