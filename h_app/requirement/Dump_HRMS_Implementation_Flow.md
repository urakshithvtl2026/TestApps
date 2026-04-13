# HRMS Implementation Flow

> Related: [HRMS System Requirements](./HRMS_Requirements.md)

---

## Overview

This document describes how the HRMS system works from each user's perspective, including login flows, role-based access, and key process flows.

---

## 1. System Entry Flow (All Users)

```
[ User visits app ]
        |
        v
[ Login Page ]
        |
   credentials?
   /          \
 No            Yes
  |             |
  v             v
[Show error]  [ Verify role ]
                    |
          +---------+---------+
          |         |         |         |
          v         v         v         v
       [Admin]  [HR Mgr]  [Manager] [Employee]
          |         |         |         |
          v         v         v         v
      [Admin     [HR       [Manager  [Employee
       Dashboard] Dashboard] Dashboard] Dashboard]
```

---

## 2. Role-Based Flow

### Admin
```
[ Admin Login ]
        |
        v
[ Admin Dashboard ]
        |
   +----+----+----+----+----+
   |    |    |    |    |    |
   v    v    v    v    v    v
[Users] [Roles] [Audit Log] [Settings] [Reports] [All Modules]
```

---

### HR Manager
```
[ HR Manager Login ]
        |
        v
[ HR Dashboard ]
        |
   +----+----+----+----+----+----+
   |    |    |    |    |    |    |
   v    v    v    v    v    v    v
[Employees] [Payroll] [Attendance] [Recruitment] [Training] [Benefits] [Announcements]
```

---

### Manager
```
[ Manager Login ]
        |
        v
[ Manager Dashboard ]
        |
   +----------+----------+----------+
   |          |          |          |
   v          v          v          v
[My Team   [Approve /  [Team      [Team
 Members]   Reject      Attendance  Performance
            Leave]      Report]     Review]
```

---

### Employee
```
[ Employee Login ]
        |
        v
[ Employee Dashboard ]
        |
   +-------+-------+-------+-------+-------+
   |       |       |       |       |       |
   v       v       v       v       v       v
[My      [Clock  [Leave  [My     [My     [Announce-
 Profile] In/Out] Request] Payslip] Assets] ments]
```

---

## 3. Key Process Flows

### Leave Request Flow
```
[ Employee submits leave request ]
        |
        v
[ System checks leave balance ]
        |
   balance OK?
   /         \
 No            Yes
  |             |
  v             v
[Reject -    [ Notify Manager ]
 no balance]        |
              Manager reviews
              /           \
           Reject         Approve
              |              |
              v              v
     [ Notify Employee ] [ Notify Employee + HR ]
                                  |
                                  v
                     [ Attendance auto-marked as Leave ]
```

---

### Payroll Flow
```
[ HR opens Payroll for the month ]
        |
        v
[ System pulls: Salary + Allowances + Deductions ]
        |
        v
[ Calculate attendance days / overtime / leave without pay ]
        |
        v
[ Generate payroll summary ]
        |
        v
[ HR Manager reviews and approves ]
        |
        v
[ Payslips generated per employee ]
        |
        v
[ Employee can view / download payslip ]
```

---

### Recruitment Flow
```
[ Department Head submits headcount request ]
        |
        v
[ HR Manager approves → creates Job Posting ]
        |
        v
[ Applicants apply ]
        |
        v
[ HR screens applicants ]
        |
        v
[ Schedule Interview ]
        |
        v
[ Interview done → Decision ]
        |
   Hired?
   /      \
 No        Yes
  |          |
  v          v
[Mark      [Generate Offer Letter]
 Rejected]          |
                    v
         [ Applicant accepts? ]
              /         \
            No            Yes
             |              |
             v              v
         [Archive]    [ Convert to Employee ]
                             |
                             v
                    [ Trigger Onboarding ]
```

---

### Onboarding Flow
```
[ New employee record created ]
        |
        v
[ System creates onboarding checklist ]
        |
        v
[ Tasks assigned to: HR / IT / Manager ]
        |
   +----+----+----+
   |         |    |
   v         v    v
[HR:       [IT:  [Manager:
 Contract   Setup  Intro &
 signing,   access, orientation]
 ID, docs]  laptop]
        |
        v
[ All tasks completed? ]
        |
   /         \
 No            Yes
  |             |
  v             v
[Follow up]  [ Onboarding marked complete ]
                    |
                    v
            [ Employee becomes active ]
```

---

### Performance Review Flow
```
[ Review period starts (quarterly / annual) ]
        |
        v
[ Employee completes self-assessment ]
        |
        v
[ Manager reviews + adds feedback ]
        |
        v
[ Rating submitted (1–5) ]
        |
        v
[ HR records final review ]
        |
   Low rating?
   /          \
 No            Yes
  |             |
  v             v
[Archive     [ Consider PIP ]
 review]            |
                    v
            [ Set improvement goals ]
                    |
                    v
            [ Follow-up review scheduled ]
```

---

## 4. Notification Triggers

| Event                        | Notified         |
|------------------------------|------------------|
| Leave request submitted      | Manager          |
| Leave approved / rejected    | Employee         |
| Contract renewal due (30d)   | HR Manager       |
| Probation end date (7d)      | HR Manager       |
| Payslip generated            | Employee         |
| New announcement posted      | Target group     |
| Asset assigned               | Employee         |
| Training assigned            | Employee         |
| Interview scheduled          | Applicant + HR   |
| Onboarding task due          | Assignee         |

---

## 5. Data Access Summary

| Module              | Admin | HR Mgr | Manager | Employee |
|---------------------|-------|--------|---------|----------|
| Employee Records    | All   | All    | Team    | Own      |
| Attendance          | All   | All    | Team    | Own      |
| Leave               | All   | All    | Team    | Own      |
| Payroll             | All   | All    | —       | Own      |
| Recruitment         | All   | All    | —       | —        |
| Performance         | All   | All    | Team    | Own      |
| Training            | All   | All    | Team    | Own      |
| Assets              | All   | All    | —       | Own      |
| Benefits            | All   | All    | —       | Own      |
| Announcements       | All   | All    | View    | View     |
| Reports             | All   | All    | Team    | —        |
| User & Roles        | All   | —      | —       | —        |
