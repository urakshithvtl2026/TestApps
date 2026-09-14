# HRMS Frontend Requirements (Mocked Data)

> Source baseline: [HRMS_Requirements.md](./HRMS_Requirements.md)
> Process reference: [HRMS_Implementation_Flow.md](./HRMS_Implementation_Flow.md)
> Implementation status last updated: 2026-04-15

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
- Framework: **Angular 19** (standalone components, no NgModules)
- Styling: SCSS + design tokens (`src/styles/_variables.scss`, `src/styles/_mixins.scss`)
- UI Library: **Angular Material** (mat-card, mat-table, mat-dialog, mat-tabs, etc.)
- Charts: **Apache ECharts via ngx-echarts** (tree-shaken with explicit core imports)
- State: **Angular Signals** (not NgRx)
- Routing: Angular Router with functional guards (`authGuard`, `roleGuard`)
- Forms: Reactive Forms with field-level validation messages
- Tables: `MatPaginator` + `MatSort` simulating server-side behavior per component
- ~~Internationalization-ready text keys~~ — **Deferred**: i18n not implemented in this phase

## 4. Frontend Architecture Requirements
- Feature-based folder structure:
  - `core/` — auth, guards, interceptors, services, models
  - `shared/` — components, directives, models
  - `features/` — all 14 feature modules (see §7)
  - `layout/` — main-layout, sidebar, toolbar
  - `mock-data/` — seed data files per module
- Centralized route config (`app.routes.ts`) with role metadata and lazy `loadComponent`.
- Reusable shared components — **implementation status**:
  - ~~data table~~ — **Not extracted**: tables built inline per component with MatTable + MatPaginator + MatSort
  - ~~filter panel~~ — **Not extracted**: filters built inline per component
  - ✅ **StatusBadgeComponent** — pill-shaped color-coded badge
  - ~~approval timeline~~ — **Not extracted**: approval flows handled inline
  - ✅ **ConfirmDialogComponent** — Material dialog for destructive actions
  - ~~file upload placeholder~~ — **Deferred**: not implemented
  - ✅ **PageHeaderComponent** — title + subtitle + ng-content slot for actions *(added beyond requirements)*
  - ✅ **HasRoleDirective** — structural directive for template-level role gating *(added beyond requirements)*
- Strong TypeScript interfaces for every domain model (`shared/models/employee.model.ts`, `shared/models/domain.model.ts`).

## 5. Mock Data Strategy
### 5.1 Mock Source
- ✅ In-memory TS seed files under `src/app/mock-data/` (employees, departments, attendance, payroll, recruitment, all-mock-data)
- ✅ Artificial latency: 200–700ms random delay (`environment.ts` → `mockDelay: { min: 200, max: 700 }`)
- ⚠️ Error simulation: basic structure exists but simulated error scenarios (validation conflict, 409, etc.) not yet triggered in UI

### 5.2 Mock Service Contract
✅ All services extend `BaseMockService<T>` (generic abstract class, `core/services/base-mock.service.ts`):
- `list(query)` — with pagination, search, filter, sort support
- `getById(id)`
- `create(payload)`
- `update(id, payload)`
- `remove(id)`
- `approve(id)` / `reject(id)` — present in workflow services (attendance, payroll)

### 5.3 Data Persistence in Browser
- ✅ `localStorage` with `hrms_mock_*` prefix keys; data seeded on first load, persists across page refreshes
- ✅ **Reset Mock Data** button in toolbar (`toolbar.component.ts`) clears all `hrms_mock_*` keys and reloads

## 6. Authentication and Role Simulation
- ✅ Login page (`core/auth/login/`) with demo account quick-fill buttons (no manual role selector)
- ✅ JWT-like token stored in `localStorage` under `hrms_auth_token`
- ✅ `authGuard` — functional `CanActivateFn`, redirects to `/login`
- ✅ `roleGuard` — reads `route.data['roles']`, redirects to `/forbidden`
- ✅ `/forbidden` page (403)
- ⚠️ Session expired handling: `ErrorInterceptor` catches 401 and redirects to login, but mock services don't generate token expiry events

## 7. Module-Wise Frontend Requirements

### 7.1 Employee Management
- ✅ Employee list with search, department filter, status filter, pagination
- ✅ Add/Edit employee reactive form with validation (required, email, phone pattern, min salary)
- ✅ Delete with ConfirmDialog
- ✅ Profile detail page with tabs: personal info, employment, documents, salary snapshot
- ⚠️ **History tab** — tab exists in detail page but history data not populated
- ⚠️ **Contract end date after start date** cross-field validation — not implemented

### 7.2 Attendance & Leave
- ✅ Attendance list with stat cards (present/late/absent) and status badges
- ✅ Leave request form dialog with leave type, dates, auto-calculated days, reason
- ✅ Leave approval queue (approve/reject for Manager/HR roles)
- ✅ Leave balance display per employee
- ⚠️ **Attendance calendar view** — implemented as table list, not a calendar grid
- ⚠️ **Daily clock-in/out timeline** — not implemented; only tabular clock-in/out data
- ⚠️ **Monthly summary with late/early flags** — stat cards shown but no monthly calendar breakdown

### 7.3 Payroll
- ✅ Payroll run list by month with KPI cards
- ✅ Salary components panel: base, allowances, deductions, gross/net
- ✅ Payslip detail inline view (expand per payroll run)
- ✅ Payroll approval action for PendingApproval status
- ⚠️ **Payslip preview modal** — detail shown inline, not in a dedicated modal dialog

### 7.4 Recruitment
- ✅ Job posting list as card grid
- ✅ Applicant Kanban with 6 stages: Applied → Screened → Interview → Offer → Hired → Rejected
- ✅ Move applicant between stages via context menu
- ✅ Star rating display for rated applicants
- ⚠️ **Interview scheduling UI** — stage move to "Interview" exists but no dedicated scheduling form
- ⚠️ **Convert applicant to employee** — action not implemented

### 7.5 Performance
- ✅ Review list with KPI cards (total, completed, in-progress, avg rating)
- ✅ Star rating display (self-rating, manager rating, final rating)
- ✅ Goals with progress bars in expandable detail row
- ✅ Self/manager score display
- ⚠️ **KPI/goals setup form** — not implemented (goals displayed read-only from mock data)
- ⚠️ **Self-assessment and manager review submission forms** — not implemented
- ⚠️ **PIP (Performance Improvement Plan) section** — not implemented

### 7.6 Organization Structure
- ✅ Department CRUD (table + inline add/edit form)
- ✅ Position management with department lookup and level badges
- ✅ Org chart tree view (company → departments → positions as nested mat-card)
- ⚠️ **Reporting line assignment** — org chart shows structure from mock data but no drag/drop or assignment UI

### 7.7 Onboarding & Offboarding
- ✅ Checklist accordion with tasks grouped by category (IT, HR, Department, Admin)
- ✅ Progress bar per checklist with completion percentage
- ✅ Task toggle (checkbox) to mark complete
- ✅ Overdue date highlighting
- ⚠️ **Exit interview form** — not implemented
- ⚠️ **Offboarding/clearance checklist** — not implemented (onboarding only)

### 7.8 Training & Development
- ✅ Training catalog as cards (title, instructor, duration, dates, enrollment progress)
- ✅ Category color coding (Technical, Compliance, Soft Skills)
- ✅ Enroll action (disabled when full or already enrolled)
- ✅ Assignments table with status, score, completion date, certificate expiry
- ⚠️ **Certification expiry indicator/alert** — expiry date shown in table but no visual alert for near-expiry

### 7.9 Assets Management
- ✅ Asset inventory table with search, category filter
- ✅ KPI cards (total, available, assigned, in repair)
- ✅ Assign action for available assets, Return action (with ConfirmDialog) for assigned assets
- ⚠️ **Condition log modal** — not implemented; condition shown as read-only field only

### 7.10 Benefits Management
- ✅ Benefit package cards with category icons (health, dental, vision, life insurance)
- ✅ Enroll / Opt Out actions based on enrollment status
- ✅ Enrollments table: employee, package, date, status
- ⚠️ **Renewal reminder indicators** — renewal date stored in data model but no reminder/alert UI

### 7.11 Announcements
- ✅ Announcement cards with priority color bars (Low / Normal / High / Urgent)
- ✅ Targeting by department / all
- ✅ Employee acknowledgement toggle
- ✅ Create/Edit form for Admin/HR roles
- ✅ Draft vs published status with reduced opacity for drafts

### 7.12 Users & Roles
- ✅ User accounts table with search, role filter, status filter
- ✅ Activate / Deactivate user actions
- ✅ Audit log table (timestamp, user, action, module, details, IP)
- ⚠️ **Role mapping matrix view** — not implemented; roles shown per user in table only

### 7.13 Reports & Dashboard
- ✅ Role-based dashboard with stat cards (headcount, attendance rate, open positions, payroll summary)
- ✅ ECharts: headcount trend (line), department distribution (pie), leave stats (stacked bar), monthly payroll (bar)
- ✅ Reports page with 12 report cards across 5 categories (HR, Payroll, Attendance, Performance, Compliance)
- ✅ Report generation with loading state and preview data table
- ✅ Working CSV export (creates real downloadable file)
- ⚠️ **PDF export** — deferred; CSV only

## 8. UI/UX Requirements
- ✅ Responsive breakpoints defined in `_mixins.scss`:
  - Mobile: <768px (sidebar hidden, hamburger menu in toolbar)
  - Tablet: 768–1023px
  - Desktop: ≥1024px
- ⚠️ Accessibility baseline: Material components provide baseline keyboard nav and label associations; full WCAG audit not done
- ✅ Loading states (MatProgressSpinner) in all components
- ⚠️ Empty states — partially implemented; some modules show empty tables without dedicated empty-state illustrations
- ✅ Error states — global error banner in login; snackbar toasts via `NotificationService` *(added beyond requirements)*
- ✅ Consistent status colors via `StatusBadgeComponent` and CSS utility classes

## 9. Validation and Error Handling
- ✅ Field-level validation messages (mat-error with touched guards)
- ✅ Error banner in login page + snackbar toasts for CRUD results
- ✅ ConfirmDialogComponent for all destructive actions (delete, return asset, etc.)

## 10. API Integration Readiness
- ✅ Environment configs: `environment.ts` (`useMocks: true`) and `environment.prod.ts` (`useMocks: false`)
- ✅ `AuthInterceptor` — attaches `Bearer <token>` header to all HTTP requests
- ✅ `ErrorInterceptor` — handles 401 (redirect to login), 403, and 500 globally
- ⚠️ **DTO mapping layer** — not implemented; UI models are used directly; a mapping layer should be added when integrating real APIs
- ⚠️ **Request timing/logging** — not implemented in interceptors

## 11. Frontend Deliverables
- ✅ Angular 19 app with all 14 modules navigable
- ✅ Mock datasets per module (`src/app/mock-data/`)
- ✅ Role-based demo accounts (see §14)
- ⚠️ README for running in mock mode — **not yet created** (run with `ng serve --port 4301`)
- ⚠️ API contract mapping document — **not yet created**

## 12. Acceptance Criteria — Status
| Criterion | Status |
|---|---|
| All modules accessible with mocked data | ✅ |
| Role-based routes and permissions enforced | ✅ |
| CRUD workflows fully testable in UI | ✅ (except some deferred forms — see §7) |
| Leave approval workflow with state transitions | ✅ |
| Payroll approval workflow with state transitions | ✅ |
| Responsive on mobile, tablet, desktop | ✅ (sidebar hides on mobile) |
| Mock layer replaceable by real API with minimal refactor | ✅ (one service class change per module) |

## 13. Out of Scope (Frontend Phase)
- Real backend integration
- Real email sending
- Real file storage
- Real PDF generation (CSV export is implemented as a workaround)

## 14. Demo Accounts
| Email | Password | Role |
|---|---|---|
| admin@company.com | Admin123! | Admin |
| hr@company.com | Hr123! | HR Manager |
| manager@company.com | Manager123! | Manager |
| employee@company.com | Employee123! | Employee |

## 15. Known Gaps & Deferred Items
The following items from requirements were not implemented in the initial phase:

| Item | Module | Priority |
|---|---|---|
| Attendance calendar grid view | Attendance | Medium |
| Daily clock-in/out timeline | Attendance | Low |
| Contract end > start date cross-field validation | Employee | Low |
| Employee history tab data | Employee | Low |
| Interview scheduling form | Recruitment | Medium |
| Convert applicant to employee | Recruitment | High |
| KPI/goals setup form | Performance | High |
| Self-assessment / manager review submission | Performance | High |
| PIP section | Performance | Low |
| Reporting line assignment UI | Organization | Medium |
| Offboarding / exit interview form | Onboarding | Medium |
| Condition log modal | Assets | Low |
| Certification expiry alerts | Training | Low |
| Renewal reminder indicators | Benefits | Low |
| Role mapping matrix view | Users & Roles | Medium |
| PDF export | Reports | Low |
| DataTable shared component (extraction) | Shared | Low |
| FilterPanel shared component (extraction) | Shared | Low |
| ApprovalTimeline shared component | Shared | Low |
| FileUpload placeholder component | Shared | Low |
| DTO mapping layer | Core | High (before API integration) |
| README / API contract doc | Docs | Medium |
| i18n text keys | Core | Low |
