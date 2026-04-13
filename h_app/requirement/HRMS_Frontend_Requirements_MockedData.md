# HRMS Frontend Requirements (Mocked Data)

> Source baseline: [HRMS_Requirements.md](./HRMS_Requirements.md)
> Process reference: [HRMS_Implementation_Flow.md](./HRMS_Implementation_Flow.md)

## 1. Objective
Build a fully responsive Angular frontend for HRMS using mocked data only, so UI/UX, flows, permissions, and validations are completed before backend integration.

## 2. Scope
The frontend must include all major HR modules and role-based experiences:
- Admin
- HR Manager
- Manager
- Employee

The frontend must be API-ready, but all data in this phase is served from local mocks.

## 3. Technology & Standards
- Framework: Angular (latest stable)
- Styling: SCSS + design tokens
- State: Angular Signals or NgRx (choose one and keep consistent)
- Routing: Angular Router with role guards
- Forms: Reactive Forms
- Tables: Server-like table behavior simulated in frontend (pagination, filtering, sorting)
- Charts: Dashboard charts with mocked datasets
- Internationalization-ready text keys (even if only one language is initially shown)

## 4. Frontend Architecture Requirements
- Feature-based folder structure:
  - core (auth, guards, interceptors, services)
  - shared (components, pipes, directives, models)
  - features (employee, attendance, payroll, recruitment, performance, org, onboarding, training, assets, benefits, announcements, users-roles, reports)
- Centralized route config with role metadata.
- Reusable UI components for:
  - data table
  - filter panel
  - status badge
  - approval timeline
  - modal/dialog forms
  - file upload placeholder
- Strong TypeScript interfaces for every domain model.

## 5. Mock Data Strategy
### 5.1 Mock Source
- Use in-memory JSON/TS mock files per module.
- Add artificial latency (200-700ms) for request simulation.
- Simulate success and error responses (validation errors, unauthorized, conflict).

### 5.2 Mock Service Contract
Each mock service must expose methods that mirror future backend endpoints:
- list(query)
- getById(id)
- create(payload)
- update(id, payload)
- remove(id)
- approve/reject methods for workflow modules

### 5.3 Data Persistence in Browser
- Use localStorage/sessionStorage for temporary persistence during demo use.
- Add reset button to re-seed mock data.

## 6. Authentication and Role Simulation
- Mock login page with role selection and credential simulation.
- JWT-like token mock in localStorage.
- Route guards:
  - AuthGuard
  - RoleGuard
- Unauthorized route page (403) and session expired handling.

## 7. Module-Wise Frontend Requirements

### 7.1 Employee Management
- Employee list with search, filters, pagination.
- Add/Edit/Delete employee forms.
- Profile detail page with tabs:
  - personal info
  - employment
  - documents
  - salary snapshot
  - history
- Validation examples:
  - required fields
  - email format
  - phone format
  - contract end date after start date

### 7.2 Attendance & Leave
- Attendance calendar and daily clock timeline.
- Leave request form with leave balance preview.
- Leave approval queue for manager/HR.
- Monthly attendance summary with late/early flags.

### 7.3 Payroll
- Payroll run page by month.
- Salary components panel: base, allowances, deductions.
- Payslip preview modal.
- Payroll approval screen with summary cards.

### 7.4 Recruitment
- Job posting CRUD.
- Applicant Kanban by stage:
  - Applied
  - Screened
  - Interview
  - Offer
  - Hired
  - Rejected
- Interview scheduling UI.
- Convert applicant to employee action.

### 7.5 Performance
- KPI/goals setup form.
- Self-assessment and manager review forms.
- Rating input (1-5) with comments.
- Performance history timeline and PIP section.

### 7.6 Organization Structure
- Department and position management screens.
- Reporting line assignment.
- Org chart placeholder view (tree).

### 7.7 Onboarding & Offboarding
- Checklist templates and assigned tasks by department.
- Progress tracker and completion status.
- Exit interview form and clearance checklist.

### 7.8 Training & Development
- Training catalog and assignment.
- Completion tracking.
- Certification expiry indicators.

### 7.9 Assets Management
- Asset inventory table.
- Assign/return actions linked to employee.
- Condition log modal.

### 7.10 Benefits Management
- Benefit package setup.
- Employee enrollment/opt-out.
- Renewal reminder indicators.

### 7.11 Announcements
- Announcement create/post UI.
- Targeting by department/location/all.
- Employee acknowledgement toggle.

### 7.12 User & Roles
- User account management pages.
- Role mapping matrix view.
- Audit log viewer (mocked records).

### 7.13 Reports & Dashboard
- Dashboard by role.
- KPI cards and trends.
- Export buttons (mock behavior with generated CSV/PDF placeholders).

## 8. UI/UX Requirements
- Responsive breakpoints:
  - Mobile: <768px
  - Tablet: 768-1023px
  - Desktop: >=1024px
- Accessibility baseline:
  - keyboard navigation
  - form label associations
  - contrast compliance
- Clear empty states, loading states, and error states.
- Consistent status colors:
  - success
  - warning
  - danger
  - info

## 9. Validation and Error Handling
- Field-level validation messages.
- API-like error banner/toast simulation.
- Guarded actions with confirmation dialogs for destructive operations.

## 10. API Integration Readiness
- Environment-based base URL config prepared for backend switch.
- HTTP interceptor prepared for:
  - auth header
  - global error handling
  - request timing/logging
- DTO mapping layer to isolate UI models from API contracts.

## 11. Frontend Deliverables
- Angular app with all modules navigable.
- Mock datasets per module.
- Role-based demo accounts.
- README for running frontend in mock mode.
- API contract mapping document (endpoint placeholders and DTOs).

## 12. Acceptance Criteria
- All listed modules are accessible and function with mocked data.
- Role-based routes and permissions are enforced.
- CRUD workflows are fully testable in UI.
- Approval workflows (leave, payroll) simulate real state transitions.
- App is responsive on mobile, tablet, and desktop.
- Mock layer can be replaced by real API services with minimal refactor.

## 13. Out of Scope (Frontend Phase)
- Real backend integration.
- Real email sending.
- Real file storage.
- Real PDF generation service.

## 14. Suggested Mock Demo Accounts
- admin@company.com / Admin123! (Admin)
- hr@company.com / Hr123! (HR Manager)
- manager@company.com / Manager123! (Manager)
- employee@company.com / Employee123! (Employee)
