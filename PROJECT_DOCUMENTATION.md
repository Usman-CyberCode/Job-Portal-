# JobBridge — Academic Project Documentation

## 1. Introduction
**JobBridge** is a web-based Job Recruitment & Management System developed as a university project using **HTML5, CSS3, and TypeScript**. It demonstrates a complete three-role recruitment lifecycle without external frontend frameworks.

## 2. Problem Statement
Connecting job seekers, employers, and platform administrators requires structured workflows for job discovery, application tracking, interview coordination, and content moderation.

## 3. Objectives
- Design a modular, database-ready TypeScript architecture.
- Implement role-based access control across Candidate, Employer, and Admin dashboards.
- Deliver a clean, responsive, minimal corporate user interface.

## 4. Scope
The system covers public job browsing, candidate profile/resume management, employer job/applicant/interview management, notification delivery, and administrative analytics/moderation.

## 5. Functional Requirements
- **Authentication & RBAC:** Role-based login, registration, and dashboard route guards.
- **Candidate:** Profile editing, printable resume builder, multi-criteria job search, saved jobs, job comparison (max 3), application submission/withdrawal, status timeline, interview responses, and job reporting.
- **Employer:** Company profile CRUD, job posting/editing/closing/expiry, applicant filtering, status updates, and interview scheduling/rescheduling/cancellation.
- **Admin:** Live analytics with date filters, user activation/suspension, job moderation, company verification, and report resolution.

## 6. Non-Functional Requirements
- **Maintainability:** Strict TypeScript (`strict: true`) with separated HTML, CSS, and TS layers.
- **Usability & Responsiveness:** Consistent navy/blue/white/light-gray palette across desktop, tablet, and mobile.
- **Reliability:** Duplicate prevention for applications, saved jobs, comparisons, and job reports.

## 7. Use Cases
- **Candidate:** Register -> Complete Profile -> Build Resume -> Search & Compare Jobs -> Apply -> Track Timeline -> Accept/Decline Interview.
- **Employer:** Login -> Manage Company Profile -> Post Job -> Review Applicants -> Shortlist -> Schedule Interview.
- **Admin:** Login -> Review Analytics -> Suspend/Activate Users -> Verify Companies -> Resolve Job Reports.

## 8. System Architecture Overview
- **Presentation Layer:** Semantic HTML5 pages + modular CSS3 (`variables.css`, `base.css`, `components.css`, `landing.css`, `pages.css`).
- **Application Layer:** TypeScript page controllers (`src/pages/*.ts`) and shared navbar (`src/components/navbar.ts`).
- **Data Layer:** Strongly typed models (`src/types/models.ts`) and centralized `localStorage` CRUD (`src/utils/storage.ts`).

## 9. Data Storage Design (Database-Ready Entities)
`User`, `CandidateProfile`, `EmployerProfile`, `Company`, `Job`, `Application`, `Resume`, `Interview`, `Notification`, `SavedJob`, `JobReport`, `CompanyVerification`, and `JobView`—linked via unique IDs (`userId`, `companyId`, `jobId`, `applicationId`).

## 10. Module Descriptions
- `models.ts`: Core TypeScript interfaces.
- `storage.ts`: Centralized `localStorage` persistence, duplicate guards, and automatic job expiry.
- `dom.ts`: Safe DOM helpers (`getEl` via `document.getElementById`), HTML escaping, and role guards.
- `navbar.ts`: Dynamic role-based navigation and unread notification/compare counters.

## 11. Limitations
- Data is stored in browser `localStorage` (no backend database or cross-device sync).
- Authentication is simulated client-side for academic demonstration.

## 12. Future Enhancements
- REST/GraphQL backend with PostgreSQL/MongoDB.
- JWT authentication and password hashing.
- Email/SMS notification integration.

## 13. Conclusion
JobBridge successfully demonstrates a complete, maintainable, and presentation-ready Job Recruitment & Management System built with pure HTML5, CSS3, and TypeScript.
