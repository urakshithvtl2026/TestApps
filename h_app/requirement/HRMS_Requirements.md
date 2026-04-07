# HRMS System Requirements

> Implementation flows & diagrams: [HRMS_Implementation_Flow.md](./HRMS_Implementation_Flow.md)

## Overview
A Human Resource Management System (HRMS) to manage employees, attendance, payroll, recruitment, performance, and all HR operations across the organization.

---

## Core Modules & Functionality

### 1. Employee Management
- Add / Edit / Delete employee records
- Employee profile (personal info, contact, emergency contact, photo)
- Department and position assignment
- Employment type (full-time, part-time, contract, intern)
- Employment status (active, resigned, terminated, on probation)
- Employee ID auto-generation
- Document uploads (ID, contract, certifications)
- Start date and contract end date tracking
- Probation period tracking
- Work location assignment (office, remote, hybrid)

### 2. Attendance & Leave
- Daily attendance tracking (clock in / clock out)
- Manual attendance entry (by HR / Admin)
- Late arrival and early departure flagging
- Leave request and approval workflow (employee → manager → HR)
- Leave types (annual, sick, unpaid, emergency, maternity/paternity)
- Leave balance tracking per employee per year
- Leave carry-over settings
- Leave history per employee
- Attendance reports (daily, weekly, monthly summary)
- Overtime tracking and approval

### 3. Payroll
- Basic salary setup per employee
- Allowances (transport, housing, meal, etc.)
- Deductions (tax, insurance, loan repayment, etc.)
- Monthly payroll calculation
- Payslip generation and download (PDF)
- Payroll approval workflow
- Payroll history and audit log
- Bank account info per employee
- Salary revision history
- Statutory contributions tracking (SSO, income tax, etc.)

### 4. Recruitment
- Job posting management (title, department, description, requirements)
- Applicant tracking stages: Applied → Screened → Interview → Offer → Hired / Rejected
- Interview scheduling and notes
- Offer letter generation
- Convert applicant to employee on hire
- Source tracking (LinkedIn, referral, walk-in, job board, etc.)
- Requisition approval (department head requests headcount)

### 5. Performance
- Set employee goals / KPIs per review period
- Periodic performance review (quarterly / annual)
- Self-assessment by employee
- Manager assessment and feedback
- Rating system (1–5 scale)
- Performance history per employee
- Probation review tracking
- Performance improvement plan (PIP) management

### 6. Organization Structure
- Department creation and management
- Position / job title management
- Branch / location management (for multi-site companies)
- Org chart view (visual hierarchy)
- Reporting line (who reports to whom)
- Headcount per department
- Cost center assignment

### 7. Onboarding & Offboarding
- New hire onboarding checklist (IT setup, orientation, document signing)
- Task assignment to HR, IT, and manager during onboarding
- Offboarding checklist (asset return, exit interview, access revocation)
- Exit interview form and record
- Clearance tracking per department

### 8. Training & Development
- Training program creation (name, type, date, trainer, location)
- Assign training to employees or departments
- Track employee training completion
- Certification tracking with expiry dates
- Training feedback / evaluation
- Training cost tracking

### 9. Assets Management
- Asset register (laptop, phone, access card, vehicle, etc.)
- Assign assets to employees
- Asset return tracking on resignation / offboarding
- Asset condition log
- Asset request workflow

### 10. Benefits Management
- Define benefit types (health insurance, dental, pension, meal allowance)
- Assign benefit packages per employment type or grade
- Employee enrollment and opt-out
- Benefit cost tracking
- Renewal and expiry reminders

### 11. Announcements
- Post company-wide announcements
- Target by department, location, or all staff
- Pin important notices
- Employees acknowledge/read confirmation
- Archive old announcements

### 12. User & Roles
- Roles: Admin, HR Manager, Manager, Employee
- Role-based access control per module
- User account creation and deactivation
- Password reset and change
- Audit log (who did what and when)
- Session management / auto logout

### 13. Reports & Dashboard
- Total headcount (by department, status, type, location)
- Attendance summary (present, absent, late, on leave)
- Payroll cost overview (monthly, yearly)
- Turnover rate and headcount trend
- Upcoming contract renewals and probation end dates
- Leave utilization per employee
- Holiday schedule overview
- Training completion rate
- Asset inventory summary
- Export reports (CSV / PDF)

---

## User Roles

| Role        | Access Level                                                                      |
|-------------|-----------------------------------------------------------------------------------|
| Admin       | Full system access including settings, users, and audit logs                      |
| HR Manager  | All HR modules: employees, payroll, leave, recruitment, training, benefits        |
| Manager     | View team attendance, approve/reject leave, performance reviews, team reports     |
| Employee    | Own profile, clock in/out, leave requests, payslip, training, assets, holiday list |

---

## Tech Stack & Notes
- Web-based application built with **Angular** (frontend)
- Backend powered by **.NET Core API**
- Fully **mobile responsive** (desktop, tablet, and mobile)
- Secure authentication (login / logout / session timeout)
- Role-based route and data protection
- Data export (CSV / PDF)
- Notifications (in-app + email)
- File/document storage support
- Multi-branch / multi-location support
