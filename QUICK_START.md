# Quick Start Guide - HR CV Management System

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ installed
- Angular CLI installed (`npm install -g @angular/cli`)
- Backend running on `http://localhost:8089`

### Installation

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Start Development Server:**
   ```bash
   ng serve
   ```

3. **Access Application:**
   Open browser to `http://localhost:4200`

---

## 🎯 Quick Navigation

### Main Features (in Sidebar):

1. **HR CV Management** → Search CVs (dual mode: employees + candidates)
2. **AI Recruitment** → Upload CVs & AI-powered matching
3. **Employee Registration** → Multi-step wizard for new employees

---

## 📖 Usage Examples

### Example 1: Search for Java Developers (Internal Employees)

1. Click **"HR CV Management"** in sidebar
2. Click **"Employee CVs"** button
3. Type **"Java"** in search box
4. View matching employees with Java skills
5. Click **"View Details"** to see full CV

### Example 2: Find Best Candidates for a Job

1. Click **"AI Recruitment"** in sidebar
2. **Tab 1:** Upload candidate CVs (drag & drop)
3. **Tab 2:** Enter job description and required skills
   - Title: "Senior Full Stack Developer"
   - Description: "We need an experienced developer..."
   - Skills: Java, Spring Boot, Angular, AWS
4. Click **"Find Best Candidates"**
5. **Tab 3:** View ranked candidates by AI match score
6. Export results to CSV

### Example 3: Register New Employee

1. Click **"Employee Registration"** in sidebar
2. **Step 1:** Enter employee details (name, email, employee #, department)
3. **Step 2:** Upload CV (drag & drop PDF)
4. **Step 3:** Capture biometric (simulated fingerprint)
5. **Step 4:** Review and complete

---

## 🔧 Configuration

### Backend URL
Edit `src/environments/environment.ts`:
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8089',  // Change this if backend runs elsewhere
};
```

### CORS Setup (Backend)
Ensure your Spring Boot backend allows:
```java
@CrossOrigin(origins = "http://localhost:4200")
```

---

## 📊 Key Components

### 1. HR CV Search (`/apps/hr-cv-search`)
- **Purpose:** Search and manage both employee and recruitment CVs
- **Key Feature:** Toggle between two modes with one button
- **Actions:** View, download, delete, change status

### 2. AI Recruitment Dashboard (`/apps/hr-recruitment-dashboard`)
- **Purpose:** AI-powered candidate ranking
- **Key Feature:** Real-time CV analysis and job matching
- **Outputs:** Ranked list with match percentages, skills comparison

### 3. Employee Registration (`/apps/employee-registration`)
- **Purpose:** Onboard new employees with complete profile
- **Key Feature:** 4-step wizard with CV and biometric capture
- **Result:** Complete employee record ready for work

---

## 🎨 UI Highlights

### Color Coding:
- 🔵 **Blue** = Active, primary actions
- 🟣 **Purple** = Recruitment-specific
- 🔴 **Red** = Errors, missing data
- 🟢 **Green** = Success, completed

### Match Score Colors:
- **80%+** = Excellent match (Blue)
- **60-79%** = Good match (Purple)
- **Below 60%** = Fair match (Red)

### Status Badges:
- **ACTIVE** = Currently in use
- **INACTIVE** = Not in use
- **UNDER_REVIEW** = Being evaluated

---

## 🔍 API Endpoints Reference

### Most Used Endpoints:

**Search CVs:**
```
GET /api/employee-cv/search?keyword=Java
GET /api/hr/cvs
```

**Upload CV:**
```
POST /api/employee-cv/upload (multipart: employeeId, cvFile, replaceExisting)
POST /api/hr/upload-cv (multipart: file, candidateName, email)
```

**AI Matching:**
```
POST /api/hr/search-best
Body: { title, description, requiredSkills, experienceLevel }
```

**Employee Management:**
```
POST /api/employees
GET /api/employees/{id}
```

**Biometric:**
```
POST /api/biometric/register
GET /api/biometric/employee/{id}
```

---

## 🐛 Troubleshooting

### Issue: Can't see uploaded CVs
**Solution:** Check backend is running and CORS is configured

### Issue: AI matching not working
**Solution:** Ensure job description is at least 50 characters

### Issue: File upload fails
**Solution:** Check file size (max 5MB) and format (PDF, DOC, DOCX)

### Issue: Biometric capture stuck
**Solution:** Wait 2 seconds for simulated capture to complete

---

## 📱 Mobile Responsive

All components are mobile-friendly:
- Breakpoint: **768px**
- Grid layouts adapt automatically
- Forms stack vertically on mobile
- Touch-friendly buttons and interactions

---

## 🔐 Security Notes

- Bearer token authentication (stored in localStorage)
- File upload validation (size + type)
- Form validation on all inputs
- CORS protection
- Error messages don't expose sensitive data

---

## 📈 Performance Tips

1. **Lazy Loading:** All routes use lazy loading
2. **Debounced Search:** Search waits 1 second after typing
3. **Pagination:** Consider adding pagination for large CV lists
4. **Caching:** Consider caching frequently accessed data

---

## 🎓 Training Checklist

For HR Users:
- [ ] Know how to toggle between Employee/Recruitment CV modes
- [ ] Can search CVs by skills
- [ ] Can upload new candidate CVs
- [ ] Can use AI matching feature
- [ ] Can export results

For Admins:
- [ ] Can register new employees
- [ ] Can upload employee CVs
- [ ] Can manage CV statuses
- [ ] Can view employee dashboards

---

## 📞 Support

For issues or questions:
1. Check this guide first
2. Review `IMPLEMENTATION_GUIDE.md` for detailed documentation
3. Check browser console for errors
4. Verify backend API is responding

---

## 🎉 Success Criteria

You're ready to go when:
- ✅ Can access all three main components
- ✅ Can search CVs in both modes
- ✅ Can upload and view CVs
- ✅ Can register a new employee
- ✅ AI matching returns ranked results

---

**Happy Recruiting! 🚀**
