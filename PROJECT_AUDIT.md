# Project Audit — Job Portal

**Audit Date:** 2026-12-21  
**Project Path:** `C:\job-portal-main\job-portal-main`  
**Repository:** `https://github.com/Dineshreddy142/job-portal`  
**Owner:** Nuthanakalva Dinesh Reddy

---

## 1. Existing Architecture & Features

### Backend (`backend/`, Spring Boot 3.5.14, Java 17)
- **Controllers:** `AuthController`, `UserController`, `JobController`, `ApplicationController`, `SavedJobController`, `NotificationController`, `AdminController`, `SecurityController`, `ReportController`, `ChatController`, `MailController`
- **Entities:** `User`, `Role` (`ADMIN`, `RECRUITER`, `JOB_SEEKER`, `SECURITY_ADMIN`), `Job`, `Application`, `SavedJob`, `Notification`, `Report`, `Otp`, `PasswordResetToken`, `EmailMessage`
- **Security:** Stateless JWT (`JwtAuthFilter`), `BCryptPasswordEncoder`, Bucket4j rate limiting (`RateLimitingFilter`), CORS configuration, `SecurityUtils` ownership checks, security headers (`X-Content-Type-Options`, `X-Frame-Options`, `HSTS`)

### Frontend (`frontend/`, React 18, Vite 8, Tailwind CSS 3, Recharts, Lucide)
- **Pages:** `Home`, `Jobs`, `JobDetails`, `Login`, `Register`, `ForgotPassword`, `ResetPassword`, `Dashboard`, `MyApplications`, `SavedJobs`, `Interviews`, `Notifications`, `MailInbox`, `Profile`, `RecruiterOverview`, `RecruiterJobs`, `RecruiterApplicants`, `AiMatcher`, `AdminDashboard`, `SecurityDashboard`
- **Layouts & Contexts:** `MainLayout`, `RecruiterLayout`, `Navbar`, `Sidebar`, `RecruiterNavbar`, `RecruiterSidebar`, `AuthContext`, `ThemeContext`, `ChatBot`

---

## 2. Working Features (Verified)
- Email/password login, JWT issuance, role-based routing (`ADMIN`, `SECURITY_ADMIN`, `RECRUITER`, `JOB_SEEKER`)
- Public job listing (`GET /api/jobs`) and job detail retrieval
- AWS RDS MySQL connectivity (`job-portal-db.cj84c4cicldu.ap-southeast-2.rds.amazonaws.com`)
- Admin stats, user status toggle, job deletion, report status updates
- Security Admin recruiter verification workflow (`verified` vs `unverified` recruiters)
- Recruiter job CRUD, applicant list, status updates, and AI matcher endpoint

---

## 3. Bugs & Gaps Identified
1. **Local Directory Is Not a Git Repository:** Downloaded ZIP without `.git`; needs safe initialization/connection to `https://github.com/Dineshreddy142/job-portal` without overwriting remote history.
2. **Missing Backend Automated Tests:** `backend/src/test` is empty; `.github/workflows/deploy.yml` has a placeholder test step (`echo "Tests passed!"`) and targets JDK 21 instead of JDK 17.
3. **Missing Flyway Database Migrations:** Uses `spring.jpa.hibernate.ddl-auto=update` without versioned Flyway migrations (`V1__...`).
4. **Missing Core Entities & Endpoints:**
   - No `/api/contact` (`contact_messages` table) or Contact Us page
   - No `/api/companies` (`companies` table) or Companies directory
   - No `/api/ai` controller (Gemini-powered resume analysis, job description generator, cover letter generator, interview question generator with graceful fallback & consent)
   - No `/api/health` / Actuator health endpoint
   - No dedicated `NotFound` (404) page
5. **Frontend UX & Landing Page Gaps:**
   - Missing Companies, Internships, Career Resources, About Us, Contact, FAQ, and How It Works sections on Landing/Navigation
   - Missing Toast notification system and Skeleton loading states
   - `Login.jsx` hardcodes `GOOGLE_CLIENT_ID` instead of reading `import.meta.env.VITE_GOOGLE_CLIENT_ID`
   - `Job Seeker Profile` lacks extended career fields (headline, phone, location, skills, experience, education, GitHub/LinkedIn/Portfolio URLs, expected salary, notice period)
6. **Security & Production Hardening:**
   - `AdminUserSeeder` / `SecurityUserSeeder` must not seed hardcoded passwords in `aws`/production profile
   - `application.properties` has `changeme` fallbacks; production profile (`application-aws.properties`) must enforce env vars and `ddl-auto=validate`
7. **Portfolio & AWS CLI Profile:**
   - `C:\portfolio` was not found on disk (will check/report honestly)
   - Only `aster-dev` AWS CLI profile is configured locally; a separate `jobportal` AWS profile is required before automated AWS CLI provisioning.

---

## 4. Implementation Roadmap (In Progress)
1. **Backend Core:** Add Flyway + Actuator + `application-aws.properties`, extend `User` profile fields, add `ContactMessage`, `Company`, `AiController`/`AiService`, and `HealthController`.
2. **Frontend Core:** Add `ToastContext`, `Skeleton` components, `NotFound` page, enhanced `Home` landing page (Companies, Internships, Career Resources, About, Contact, FAQ, DB stats), enhanced `Profile` (career details + resume management + AI resume analyzer with consent), and AI tools in Recruiter/Seeker dashboards.
3. **Testing:** Add JUnit 5 + SpringBootTest + MockMvc backend tests and Playwright E2E + responsive viewport tests (`320px` to `1920px`).
4. **CI/CD & Documentation:** Fix `.github/workflows/deploy.yml` (JDK 17, real tests, build), add `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `API_DOCUMENTATION.md`, `AWS_DEPLOYMENT.md`, `ENVIRONMENT_SETUP.md`, `TEST_REPORT.md`, `SECURITY.md`, `DEPLOYMENT_CHECKLIST.md`, `AWS_COST_REPORT.md`, `ROLLBACK.md`, `AWS_CLEANUP.md`.
