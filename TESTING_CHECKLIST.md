# ✅ Testing Checklist - Verify Your Installation

## 🚀 Before You Start

- [ ] Backend is running on `http://localhost:8089`
- [ ] Angular dev server is running (`ng serve`)
- [ ] Browser is open to `http://localhost:4200`
- [ ] You're logged in to the application

---

## ✅ Test 1: Navigation & UI

### Check Sidebar Menu
- [ ] Open the application
- [ ] Look at the left sidebar
- [ ] Find "Apps" section
- [ ] **Verify you see:**
  - [ ] HR CV Management (new)
  - [ ] AI Recruitment (new)
  - [ ] Employee Registration (new)
  - [ ] All icons display correctly

### Test Navigation
- [ ] Click "HR CV Management" → Page loads
- [ ] Click "AI Recruitment" → Page loads
- [ ] Click "Employee Registration" → Page loads
- [ ] Browser back button works
- [ ] No console errors (press F12 to check)

**✅ PASS if all navigation works without errors**

---

## ✅ Test 2: HR CV Management Component

### Access the Component
- [ ] Click "HR CV Management" in sidebar
- [ ] Page loads successfully
- [ ] You see the header "HR CV Management System"
- [ ] Statistics cards display (may show 0 if no data)

### Test Dual Mode Toggle
- [ ] You see two buttons: "Recruitment CVs" and "Employee CVs"
- [ ] Click "Recruitment CVs" → Active (highlighted)
- [ ] Click "Employee CVs" → Active (highlighted)
- [ ] Toggle switches between modes smoothly

### Test Search (if you have data)
- [ ] Type "test" in search box
- [ ] Search updates in real-time (after typing)
- [ ] Clear search (X button) works
- [ ] Empty state shows if no results

### Test CV Card Actions (if you have CVs)
- [ ] CV cards display with information
- [ ] "View Details" button opens modal
- [ ] Modal shows CV information
- [ ] Close modal works
- [ ] "Delete" button shows confirmation
- [ ] Status menu (employee mode) works

**✅ PASS if component loads and mode toggle works**

---

## ✅ Test 3: AI Recruitment Dashboard

### Access the Component
- [ ] Click "AI Recruitment" in sidebar
- [ ] Page loads successfully
- [ ] You see "AI-Powered Recruitment Dashboard"
- [ ] Statistics cards display
- [ ] Three tabs visible: Upload CV, AI Job Matching, Ranked Results

### Test Tab 1: Upload CV
- [ ] Tab 1 is selected by default
- [ ] Drag & drop area is visible
- [ ] "Candidate Name" field is visible
- [ ] "Email" field is visible
- [ ] Can type in input fields
- [ ] Form validation works (try invalid email)

### Test File Upload (optional - if you have a CV file)
- [ ] Click drag & drop area
- [ ] File selector opens
- [ ] Select a PDF/DOC file
- [ ] File name displays
- [ ] Enter candidate name and email
- [ ] Click "Upload & Analyze with AI"
- [ ] Success message appears OR error shows (check backend)

### Test Tab 2: AI Job Matching
- [ ] Click "AI Job Matching" tab
- [ ] Job title field visible
- [ ] Job description textarea visible
- [ ] Skills section visible
- [ ] Quick-add skill buttons visible
- [ ] Click a quick-add button → Skill chip appears
- [ ] "Find Best Candidates" button visible

### Test Job Form
- [ ] Type a job title
- [ ] Type a job description (50+ characters)
- [ ] Click a quick-add skill button
- [ ] Skill appears as chip
- [ ] Can remove skill (X on chip)
- [ ] Select experience level dropdown
- [ ] Form looks complete

### Test Tab 3: Ranked Results
- [ ] Click "Ranked Results" tab
- [ ] Empty state shows (if no search performed yet)
- [ ] "Export Results" button visible (may be disabled)

**✅ PASS if all tabs load and forms are functional**

---

## ✅ Test 4: Employee Registration Wizard

### Access the Component
- [ ] Click "Employee Registration" in sidebar
- [ ] Page loads successfully
- [ ] You see "Employee Registration Wizard"
- [ ] Stepper shows 4 steps
- [ ] Step 1 is active

### Test Step 1: Basic Information
- [ ] All form fields visible
- [ ] Can type in all fields
- [ ] Form validation works (try invalid email)
- [ ] Red error messages show for invalid inputs
- [ ] "Next: Upload CV" button visible

### Test Form Validation (Step 1)
- [ ] Try clicking "Next" with empty form → Errors show
- [ ] Fill "First Name" → Error clears
- [ ] Fill "Last Name" → Error clears
- [ ] Try invalid email (e.g., "test") → Error shows
- [ ] Fix email → Error clears
- [ ] Try invalid employee number → Error shows
- [ ] Use format "EMP001" → Error clears
- [ ] Select department from dropdown
- [ ] Click "Next: Upload CV" → Moves to step 2

### Test Step 2: CV Upload
- [ ] Drag & drop area visible
- [ ] Can click to browse files
- [ ] "Back" button visible
- [ ] "Skip This Step" button visible
- [ ] "Upload & Continue" button visible
- [ ] Checkbox "Replace existing" visible

### Test Step 2 Skip
- [ ] Click "Skip This Step"
- [ ] Moves to Step 3 (biometric)
- [ ] No errors occur

### Test Step 3: Biometric Registration
- [ ] Back from step 3 works (if you got here)
- [ ] Biometric type dropdown visible
- [ ] Capture visual (circle) visible
- [ ] "Start Capture" button visible
- [ ] "Skip This Step" button visible

### Test Biometric Capture (Demo)
- [ ] Click "Start Capture"
- [ ] Button disables
- [ ] Spinner appears in circle
- [ ] Animation shows (pulsing)
- [ ] After 2 seconds, success icon appears
- [ ] Success message shows
- [ ] "Next: Review" button enabled

### Test Step 4: Confirmation
- [ ] Summary cards display
- [ ] Employee information shows correctly
- [ ] CV status card shows
- [ ] Biometric status card shows
- [ ] "Back" button works
- [ ] "Start Over" button visible
- [ ] "Complete Registration" button visible

**✅ PASS if wizard completes all 4 steps without crashes**

---

## ✅ Test 5: Employee Dashboard

### Access Component (if you have an employee)
- [ ] Navigate to employee dashboard (programmatic)
- [ ] Profile card displays
- [ ] Statistics cards display
- [ ] CV information section visible (if CV uploaded)
- [ ] Combined statistics visible (if data exists)

**✅ PASS if component loads without errors**

---

## ✅ Test 6: Responsive Design

### Desktop View (> 768px)
- [ ] Sidebar visible on left
- [ ] Content area on right
- [ ] Grid layouts show multiple columns
- [ ] Cards side by side
- [ ] Forms in 2 columns

### Mobile View (< 768px)
- [ ] Resize browser to mobile width
- [ ] Sidebar collapses to hamburger menu
- [ ] Content takes full width
- [ ] Cards stack vertically
- [ ] Forms single column

**✅ PASS if layouts adapt to screen size**

---

## ✅ Test 7: Error Handling

### Test API Errors (if backend is off)
- [ ] Stop backend server
- [ ] Try to load HR CV Management
- [ ] Error snackbar should appear
- [ ] Component doesn't crash
- [ ] Shows empty state or error message

### Test Form Validation
- [ ] Try submitting forms with invalid data
- [ ] Red error messages appear
- [ ] Form doesn't submit with errors
- [ ] Error messages are clear and helpful

### Test File Upload Errors
- [ ] Try uploading file > 5MB → Error message
- [ ] Try uploading wrong file type (e.g., .txt) → Error message
- [ ] Error messages in snackbar (bottom of screen)

**✅ PASS if errors are handled gracefully**

---

## ✅ Test 8: User Experience

### Test Loading States
- [ ] When loading data, spinner appears
- [ ] "Loading..." text displays
- [ ] UI doesn't freeze
- [ ] Buttons disable during operations

### Test Success Messages
- [ ] After successful upload → Green success message
- [ ] After successful save → Success snackbar
- [ ] After successful delete → Confirmation message
- [ ] Messages auto-dismiss after 3-5 seconds

### Test Visual Feedback
- [ ] Hover over buttons → Cursor changes
- [ ] Hover over cards → Cards lift (elevation)
- [ ] Click buttons → Visual feedback
- [ ] Animations smooth (no jank)

**✅ PASS if UX feels polished**

---

## ✅ Test 9: Browser Console

### Check for Errors
- [ ] Press F12 to open developer tools
- [ ] Go to "Console" tab
- [ ] Look for red error messages
- [ ] No critical errors should appear
- [ ] Warnings are OK (yellow)

### Check Network Requests
- [ ] Go to "Network" tab
- [ ] Reload page
- [ ] Check API calls
- [ ] No 404 or 500 errors (except expected ones)
- [ ] API calls going to correct URL (localhost:8089)

**✅ PASS if no unexpected errors in console**

---

## ✅ Test 10: Integration with Backend

### Prerequisites
Your backend should have these endpoints working:
- POST /api/employees
- GET /api/employees/{id}
- POST /api/employee-cv/upload
- GET /api/employee-cv/search
- POST /api/hr/upload-cv
- POST /api/hr/search-best
- GET /api/hr/cvs
- POST /api/biometric/register
- POST /api/presence/check-in

### Test Backend Integration (if backend is ready)
- [ ] Try uploading a CV → Check backend logs
- [ ] Try AI matching → Check backend logs
- [ ] Try registering employee → Check backend logs
- [ ] Data persists after page reload
- [ ] Backend responds without errors

**✅ PASS if frontend successfully communicates with backend**

---

## 🎯 Final Checklist

### Must-Have Working:
- [x] All 3 new menu items appear in sidebar
- [x] HR CV Management page loads
- [x] AI Recruitment page loads
- [x] Employee Registration page loads
- [x] Mode toggle works (HR CV Search)
- [x] All 3 tabs work (AI Recruitment)
- [x] All 4 steps work (Registration wizard)
- [x] No compilation errors
- [x] No critical runtime errors
- [x] Forms validate input
- [x] Responsive design works

### Nice-to-Have Working:
- [ ] Backend integration complete
- [ ] Can upload real CVs
- [ ] AI matching returns results
- [ ] Can complete full employee registration
- [ ] Can search and find CVs
- [ ] Can download CVs
- [ ] Can export results to CSV

---

## 🐛 Common Issues & Solutions

### Issue: Menu items don't appear
**Solution:** Clear browser cache, reload page

### Issue: Page is blank
**Solution:** Check browser console for errors, verify routing

### Issue: API calls fail
**Solution:** Verify backend is running, check CORS configuration

### Issue: Forms don't validate
**Solution:** Check form control names match validators

### Issue: File upload doesn't work
**Solution:** Check file size (<5MB) and type (PDF, DOC, DOCX)

### Issue: Biometric capture stuck
**Solution:** Wait full 2 seconds for simulation to complete

### Issue: Styles look broken
**Solution:** Check Angular Material is properly imported

---

## 📊 Test Results Template

Copy and fill this out:

```
Date: __________
Tester: __________

Test 1 - Navigation: ☐ PASS ☐ FAIL
Test 2 - HR CV Management: ☐ PASS ☐ FAIL
Test 3 - AI Recruitment: ☐ PASS ☐ FAIL
Test 4 - Employee Registration: ☐ PASS ☐ FAIL
Test 5 - Employee Dashboard: ☐ PASS ☐ FAIL
Test 6 - Responsive Design: ☐ PASS ☐ FAIL
Test 7 - Error Handling: ☐ PASS ☐ FAIL
Test 8 - User Experience: ☐ PASS ☐ FAIL
Test 9 - Browser Console: ☐ PASS ☐ FAIL
Test 10 - Backend Integration: ☐ PASS ☐ FAIL

Overall: ☐ READY FOR USE ☐ NEEDS FIXES

Notes:
_________________________________
_________________________________
_________________________________
```

---

## ✅ Sign-Off

When all critical tests pass:

- [ ] All navigation working
- [ ] All pages load without errors
- [ ] Forms are functional
- [ ] UI looks correct
- [ ] No critical console errors

**System is ready for use! 🎉**

---

## 📞 If Tests Fail

1. Check this document: `TROUBLESHOOTING.md`
2. Check detailed docs: `IMPLEMENTATION_GUIDE.md`
3. Verify backend is running
4. Check browser console for specific errors
5. Verify all files were created correctly

---

**Good luck with testing! 🚀**
