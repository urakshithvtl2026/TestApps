# HRMS Backend Requirements (.NET 10 API + Database)

> Source baseline: [HRMS_Requirements.md](./HRMS_Requirements.md)
> Process reference: [HRMS_Implementation_Flow.md](./HRMS_Implementation_Flow.md)

## 1. Objective
Build a production-ready backend for HRMS using .NET 10 Web API with database implementation, migration strategy, and SQL table creation scripts.

## 2. Technology Stack
- Runtime: .NET 10
- API: ASP.NET Core Web API
- ORM: Entity Framework Core 10
- Database: SQL Server (2019+)
- Authentication: JWT Bearer
- Authorization: Role-based + policy-based access
- Documentation: Swagger/OpenAPI
- Logging: Serilog + structured logs
- Background jobs: Hangfire or Quartz (for scheduled jobs such as reminders)

## 3. Architecture Requirements
Use Clean/Layered Architecture:
- API Layer: controllers/endpoints, request/response DTOs, auth middleware
- Application Layer: use-cases, validation, business rules
- Domain Layer: entities, enums, domain services
- Infrastructure Layer: EF Core DbContext, repositories, external services

Cross-cutting requirements:
- FluentValidation for request validation
- Global exception handling middleware
- Standard API response envelope for errors
- Audit fields on all business tables

## 4. Security Requirements
- JWT access token with expiration.
- Refresh token support.
- Password hashing with ASP.NET Core Identity.
- Role and permission checks per module.
- Account lockout policy after failed attempts.
- Secure secrets through environment variables / user secrets / vault.

## 5. Core API Modules
- Authentication and user management
- Employee management
- Attendance and leave
- Payroll
- Recruitment
- Performance
- Organization structure
- Onboarding and offboarding
- Training and development
- Assets management
- Benefits management
- Announcements
- Reports and dashboard aggregates
- Audit logs

## 6. Database Design Standards
- Use snake_case or PascalCase consistently (script below uses PascalCase).
- Primary keys: bigint identity.
- Foreign keys with explicit ON DELETE behavior.
- Soft delete support using IsDeleted + DeletedAt on key tables.
- Timestamps in UTC.
- RowVersion for concurrency where needed.

## 7. SQL Table Creation Script (Initial Schema)

```sql
-- HRMS Database Initialization Script
-- Target: SQL Server 2019+

IF DB_ID('HRMS_DB') IS NULL
    CREATE DATABASE HRMS_DB;
GO

USE HRMS_DB;
GO

-- 1) Security and Access
CREATE TABLE Roles (
    RoleId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL UNIQUE,
    Description NVARCHAR(250) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL
);
GO

CREATE TABLE Users (
    UserId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Username NVARCHAR(100) NOT NULL UNIQUE,
    Email NVARCHAR(255) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(500) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    LastLoginAt DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL
);
GO

CREATE TABLE UserRoles (
    UserRoleId BIGINT IDENTITY(1,1) PRIMARY KEY,
    UserId BIGINT NOT NULL,
    RoleId BIGINT NOT NULL,
    AssignedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_UserRoles_Users FOREIGN KEY (UserId) REFERENCES Users(UserId),
    CONSTRAINT FK_UserRoles_Roles FOREIGN KEY (RoleId) REFERENCES Roles(RoleId),
    CONSTRAINT UQ_UserRoles_UserId_RoleId UNIQUE (UserId, RoleId)
);
GO

-- 2) Organization
CREATE TABLE Branches (
    BranchId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL,
    Code NVARCHAR(50) NOT NULL UNIQUE,
    Address NVARCHAR(300) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL
);
GO

CREATE TABLE Departments (
    DepartmentId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL,
    Code NVARCHAR(50) NOT NULL UNIQUE,
    BranchId BIGINT NULL,
    CostCenter NVARCHAR(50) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL,
    CONSTRAINT FK_Departments_Branches FOREIGN KEY (BranchId) REFERENCES Branches(BranchId)
);
GO

CREATE TABLE Positions (
    PositionId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(150) NOT NULL,
    DepartmentId BIGINT NOT NULL,
    Grade NVARCHAR(50) NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL,
    CONSTRAINT FK_Positions_Departments FOREIGN KEY (DepartmentId) REFERENCES Departments(DepartmentId)
);
GO

-- 3) Employees
CREATE TABLE Employees (
    EmployeeId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeCode NVARCHAR(30) NOT NULL UNIQUE,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(255) NOT NULL UNIQUE,
    Phone NVARCHAR(30) NULL,
    DateOfBirth DATE NULL,
    HireDate DATE NOT NULL,
    ContractEndDate DATE NULL,
    EmploymentType NVARCHAR(30) NOT NULL,
    EmploymentStatus NVARCHAR(30) NOT NULL,
    WorkLocationType NVARCHAR(20) NOT NULL,
    DepartmentId BIGINT NOT NULL,
    PositionId BIGINT NOT NULL,
    BranchId BIGINT NULL,
    ManagerEmployeeId BIGINT NULL,
    UserId BIGINT NULL,
    IsDeleted BIT NOT NULL DEFAULT 0,
    DeletedAt DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL,
    RowVersion ROWVERSION,
    CONSTRAINT FK_Employees_Departments FOREIGN KEY (DepartmentId) REFERENCES Departments(DepartmentId),
    CONSTRAINT FK_Employees_Positions FOREIGN KEY (PositionId) REFERENCES Positions(PositionId),
    CONSTRAINT FK_Employees_Branches FOREIGN KEY (BranchId) REFERENCES Branches(BranchId),
    CONSTRAINT FK_Employees_Manager FOREIGN KEY (ManagerEmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT FK_Employees_Users FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
GO

CREATE TABLE EmployeeDocuments (
    EmployeeDocumentId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    DocumentType NVARCHAR(50) NOT NULL,
    FileName NVARCHAR(255) NOT NULL,
    FilePath NVARCHAR(500) NOT NULL,
    UploadedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    ExpiresAt DATE NULL,
    CONSTRAINT FK_EmployeeDocuments_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId)
);
GO

-- 4) Attendance and Leave
CREATE TABLE AttendanceRecords (
    AttendanceRecordId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    AttendanceDate DATE NOT NULL,
    ClockIn DATETIME2 NULL,
    ClockOut DATETIME2 NULL,
    Status NVARCHAR(30) NOT NULL,
    LateMinutes INT NOT NULL DEFAULT 0,
    EarlyDepartureMinutes INT NOT NULL DEFAULT 0,
    OvertimeMinutes INT NOT NULL DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL,
    CONSTRAINT FK_AttendanceRecords_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT UQ_Attendance_Employee_Date UNIQUE (EmployeeId, AttendanceDate)
);
GO

CREATE TABLE LeaveTypes (
    LeaveTypeId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL UNIQUE,
    DaysPerYear DECIMAL(6,2) NOT NULL,
    CarryOverAllowed BIT NOT NULL DEFAULT 0,
    IsPaid BIT NOT NULL DEFAULT 1,
    IsActive BIT NOT NULL DEFAULT 1
);
GO

CREATE TABLE LeaveBalances (
    LeaveBalanceId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    LeaveTypeId BIGINT NOT NULL,
    Year INT NOT NULL,
    AllocatedDays DECIMAL(6,2) NOT NULL,
    UsedDays DECIMAL(6,2) NOT NULL DEFAULT 0,
    RemainingDays AS (AllocatedDays - UsedDays) PERSISTED,
    CONSTRAINT FK_LeaveBalances_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT FK_LeaveBalances_LeaveTypes FOREIGN KEY (LeaveTypeId) REFERENCES LeaveTypes(LeaveTypeId),
    CONSTRAINT UQ_LeaveBalances_Emp_Type_Year UNIQUE (EmployeeId, LeaveTypeId, Year)
);
GO

CREATE TABLE LeaveRequests (
    LeaveRequestId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    LeaveTypeId BIGINT NOT NULL,
    StartDate DATE NOT NULL,
    EndDate DATE NOT NULL,
    TotalDays DECIMAL(6,2) NOT NULL,
    Reason NVARCHAR(500) NULL,
    Status NVARCHAR(30) NOT NULL,
    ApprovedByEmployeeId BIGINT NULL,
    ApprovedAt DATETIME2 NULL,
    RejectedReason NVARCHAR(500) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL,
    CONSTRAINT FK_LeaveRequests_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT FK_LeaveRequests_LeaveTypes FOREIGN KEY (LeaveTypeId) REFERENCES LeaveTypes(LeaveTypeId),
    CONSTRAINT FK_LeaveRequests_Approver FOREIGN KEY (ApprovedByEmployeeId) REFERENCES Employees(EmployeeId)
);
GO

-- 5) Payroll
CREATE TABLE PayrollRuns (
    PayrollRunId BIGINT IDENTITY(1,1) PRIMARY KEY,
    PayrollMonth INT NOT NULL,
    PayrollYear INT NOT NULL,
    Status NVARCHAR(30) NOT NULL,
    ApprovedByEmployeeId BIGINT NULL,
    ApprovedAt DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL,
    CONSTRAINT FK_PayrollRuns_Approver FOREIGN KEY (ApprovedByEmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT UQ_PayrollRuns_Month_Year UNIQUE (PayrollMonth, PayrollYear)
);
GO

CREATE TABLE EmployeeCompensations (
    EmployeeCompensationId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    EffectiveFrom DATE NOT NULL,
    BasicSalary DECIMAL(18,2) NOT NULL,
    TransportAllowance DECIMAL(18,2) NOT NULL DEFAULT 0,
    HousingAllowance DECIMAL(18,2) NOT NULL DEFAULT 0,
    MealAllowance DECIMAL(18,2) NOT NULL DEFAULT 0,
    OtherAllowance DECIMAL(18,2) NOT NULL DEFAULT 0,
    TaxDeduction DECIMAL(18,2) NOT NULL DEFAULT 0,
    InsuranceDeduction DECIMAL(18,2) NOT NULL DEFAULT 0,
    LoanDeduction DECIMAL(18,2) NOT NULL DEFAULT 0,
    IsCurrent BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_EmployeeCompensations_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId)
);
GO

CREATE TABLE PayrollItems (
    PayrollItemId BIGINT IDENTITY(1,1) PRIMARY KEY,
    PayrollRunId BIGINT NOT NULL,
    EmployeeId BIGINT NOT NULL,
    BasicSalary DECIMAL(18,2) NOT NULL,
    TotalAllowance DECIMAL(18,2) NOT NULL,
    TotalDeduction DECIMAL(18,2) NOT NULL,
    NetPay DECIMAL(18,2) NOT NULL,
    WorkingDays INT NOT NULL,
    PaidDays DECIMAL(6,2) NOT NULL,
    OvertimePay DECIMAL(18,2) NOT NULL DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_PayrollItems_PayrollRuns FOREIGN KEY (PayrollRunId) REFERENCES PayrollRuns(PayrollRunId),
    CONSTRAINT FK_PayrollItems_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT UQ_PayrollItems_Run_Employee UNIQUE (PayrollRunId, EmployeeId)
);
GO

-- 6) Recruitment
CREATE TABLE JobPostings (
    JobPostingId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    DepartmentId BIGINT NOT NULL,
    Description NVARCHAR(MAX) NOT NULL,
    Requirements NVARCHAR(MAX) NULL,
    Status NVARCHAR(30) NOT NULL,
    OpenDate DATE NOT NULL,
    CloseDate DATE NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL,
    CONSTRAINT FK_JobPostings_Departments FOREIGN KEY (DepartmentId) REFERENCES Departments(DepartmentId)
);
GO

CREATE TABLE Applicants (
    ApplicantId BIGINT IDENTITY(1,1) PRIMARY KEY,
    JobPostingId BIGINT NOT NULL,
    FirstName NVARCHAR(100) NOT NULL,
    LastName NVARCHAR(100) NOT NULL,
    Email NVARCHAR(255) NOT NULL,
    Phone NVARCHAR(30) NULL,
    Source NVARCHAR(100) NULL,
    CurrentStage NVARCHAR(30) NOT NULL,
    ResumePath NVARCHAR(500) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    UpdatedAt DATETIME2 NULL,
    CONSTRAINT FK_Applicants_JobPostings FOREIGN KEY (JobPostingId) REFERENCES JobPostings(JobPostingId)
);
GO

CREATE TABLE Interviews (
    InterviewId BIGINT IDENTITY(1,1) PRIMARY KEY,
    ApplicantId BIGINT NOT NULL,
    ScheduledAt DATETIME2 NOT NULL,
    InterviewerEmployeeId BIGINT NOT NULL,
    Notes NVARCHAR(MAX) NULL,
    Result NVARCHAR(30) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_Interviews_Applicants FOREIGN KEY (ApplicantId) REFERENCES Applicants(ApplicantId),
    CONSTRAINT FK_Interviews_Employees FOREIGN KEY (InterviewerEmployeeId) REFERENCES Employees(EmployeeId)
);
GO

-- 7) Performance
CREATE TABLE PerformanceReviews (
    PerformanceReviewId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    ReviewPeriod NVARCHAR(50) NOT NULL,
    SelfAssessment NVARCHAR(MAX) NULL,
    ManagerFeedback NVARCHAR(MAX) NULL,
    Rating INT NOT NULL,
    IsPIPRequired BIT NOT NULL DEFAULT 0,
    ReviewedByEmployeeId BIGINT NULL,
    ReviewedAt DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_PerformanceReviews_Employee FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT FK_PerformanceReviews_Reviewer FOREIGN KEY (ReviewedByEmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT CK_PerformanceReviews_Rating CHECK (Rating BETWEEN 1 AND 5)
);
GO

-- 8) Onboarding and Offboarding
CREATE TABLE OnboardingChecklists (
    OnboardingChecklistId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    TaskName NVARCHAR(200) NOT NULL,
    AssignedToDepartment NVARCHAR(100) NOT NULL,
    IsCompleted BIT NOT NULL DEFAULT 0,
    CompletedAt DATETIME2 NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_OnboardingChecklists_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId)
);
GO

CREATE TABLE OffboardingChecklists (
    OffboardingChecklistId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    TaskName NVARCHAR(200) NOT NULL,
    AssignedToDepartment NVARCHAR(100) NOT NULL,
    IsCompleted BIT NOT NULL DEFAULT 0,
    CompletedAt DATETIME2 NULL,
    ExitInterviewNotes NVARCHAR(MAX) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_OffboardingChecklists_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId)
);
GO

-- 9) Training
CREATE TABLE TrainingPrograms (
    TrainingProgramId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(200) NOT NULL,
    Type NVARCHAR(100) NULL,
    Trainer NVARCHAR(150) NULL,
    Location NVARCHAR(150) NULL,
    TrainingDate DATE NOT NULL,
    Cost DECIMAL(18,2) NOT NULL DEFAULT 0,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE EmployeeTrainings (
    EmployeeTrainingId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    TrainingProgramId BIGINT NOT NULL,
    CompletionStatus NVARCHAR(30) NOT NULL,
    CertificationExpiryDate DATE NULL,
    Feedback NVARCHAR(1000) NULL,
    CONSTRAINT FK_EmployeeTrainings_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT FK_EmployeeTrainings_Programs FOREIGN KEY (TrainingProgramId) REFERENCES TrainingPrograms(TrainingProgramId),
    CONSTRAINT UQ_EmployeeTrainings_Emp_Program UNIQUE (EmployeeId, TrainingProgramId)
);
GO

-- 10) Assets
CREATE TABLE Assets (
    AssetId BIGINT IDENTITY(1,1) PRIMARY KEY,
    AssetTag NVARCHAR(100) NOT NULL UNIQUE,
    AssetType NVARCHAR(100) NOT NULL,
    Description NVARCHAR(250) NULL,
    PurchaseDate DATE NULL,
    ConditionStatus NVARCHAR(30) NOT NULL,
    IsActive BIT NOT NULL DEFAULT 1,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

CREATE TABLE EmployeeAssets (
    EmployeeAssetId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    AssetId BIGINT NOT NULL,
    AssignedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    ReturnedAt DATETIME2 NULL,
    ReturnCondition NVARCHAR(100) NULL,
    CONSTRAINT FK_EmployeeAssets_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT FK_EmployeeAssets_Assets FOREIGN KEY (AssetId) REFERENCES Assets(AssetId)
);
GO

-- 11) Benefits
CREATE TABLE BenefitTypes (
    BenefitTypeId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(150) NOT NULL UNIQUE,
    Description NVARCHAR(300) NULL,
    IsActive BIT NOT NULL DEFAULT 1
);
GO

CREATE TABLE EmployeeBenefits (
    EmployeeBenefitId BIGINT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId BIGINT NOT NULL,
    BenefitTypeId BIGINT NOT NULL,
    EnrollmentDate DATE NOT NULL,
    ExpiryDate DATE NULL,
    MonthlyCost DECIMAL(18,2) NOT NULL DEFAULT 0,
    IsOptedOut BIT NOT NULL DEFAULT 0,
    CONSTRAINT FK_EmployeeBenefits_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT FK_EmployeeBenefits_BenefitTypes FOREIGN KEY (BenefitTypeId) REFERENCES BenefitTypes(BenefitTypeId)
);
GO

-- 12) Announcements
CREATE TABLE Announcements (
    AnnouncementId BIGINT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(200) NOT NULL,
    Body NVARCHAR(MAX) NOT NULL,
    TargetType NVARCHAR(30) NOT NULL,
    TargetReferenceId BIGINT NULL,
    IsPinned BIT NOT NULL DEFAULT 0,
    PublishedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    ExpiresAt DATETIME2 NULL,
    CreatedByUserId BIGINT NOT NULL,
    CONSTRAINT FK_Announcements_Users FOREIGN KEY (CreatedByUserId) REFERENCES Users(UserId)
);
GO

CREATE TABLE AnnouncementAcknowledgements (
    AnnouncementAcknowledgementId BIGINT IDENTITY(1,1) PRIMARY KEY,
    AnnouncementId BIGINT NOT NULL,
    EmployeeId BIGINT NOT NULL,
    AcknowledgedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_AnnouncementAcknowledgements_Announcements FOREIGN KEY (AnnouncementId) REFERENCES Announcements(AnnouncementId),
    CONSTRAINT FK_AnnouncementAcknowledgements_Employees FOREIGN KEY (EmployeeId) REFERENCES Employees(EmployeeId),
    CONSTRAINT UQ_AnnouncementAcknowledgements_Ann_Employee UNIQUE (AnnouncementId, EmployeeId)
);
GO

-- 13) Audit
CREATE TABLE AuditLogs (
    AuditLogId BIGINT IDENTITY(1,1) PRIMARY KEY,
    UserId BIGINT NULL,
    Module NVARCHAR(100) NOT NULL,
    Action NVARCHAR(100) NOT NULL,
    EntityName NVARCHAR(100) NOT NULL,
    EntityId NVARCHAR(100) NOT NULL,
    BeforeData NVARCHAR(MAX) NULL,
    AfterData NVARCHAR(MAX) NULL,
    IpAddress NVARCHAR(50) NULL,
    CreatedAt DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
    CONSTRAINT FK_AuditLogs_Users FOREIGN KEY (UserId) REFERENCES Users(UserId)
);
GO

-- Helpful indexes
CREATE INDEX IX_Employees_DepartmentId ON Employees(DepartmentId);
CREATE INDEX IX_Employees_ManagerEmployeeId ON Employees(ManagerEmployeeId);
CREATE INDEX IX_AttendanceRecords_EmployeeDate ON AttendanceRecords(EmployeeId, AttendanceDate);
CREATE INDEX IX_LeaveRequests_Employee_Status ON LeaveRequests(EmployeeId, Status);
CREATE INDEX IX_PayrollItems_EmployeeId ON PayrollItems(EmployeeId);
CREATE INDEX IX_Applicants_JobPostingId ON Applicants(JobPostingId);
CREATE INDEX IX_AuditLogs_Module_CreatedAt ON AuditLogs(Module, CreatedAt);
GO
```

## 8. API Endpoint Requirements (Minimum)

### Auth
- POST /api/auth/login
- POST /api/auth/refresh
- POST /api/auth/logout

### Employees
- GET /api/employees
- GET /api/employees/{id}
- POST /api/employees
- PUT /api/employees/{id}
- DELETE /api/employees/{id}

### Attendance and Leave
- POST /api/attendance/clock-in
- POST /api/attendance/clock-out
- GET /api/attendance?from=&to=&employeeId=
- POST /api/leave-requests
- PUT /api/leave-requests/{id}/approve
- PUT /api/leave-requests/{id}/reject

### Payroll
- POST /api/payroll/runs
- GET /api/payroll/runs/{id}
- PUT /api/payroll/runs/{id}/approve
- GET /api/payslips/{employeeId}?month=&year=

### Recruitment
- CRUD /api/job-postings
- CRUD /api/applicants
- POST /api/applicants/{id}/convert-to-employee

### Other Modules
- CRUD endpoints for training, assets, benefits, announcements, departments, positions, branches.
- GET dashboard aggregates per role.
- GET export endpoints for CSV/PDF reports.

## 9. Business Rules (Examples)
- Leave cannot be approved if balance is insufficient.
- Payroll run must be unique per month/year.
- Contract end date must be after hire date.
- Employee cannot be hard-deleted if linked to payroll/history.
- Performance rating must be between 1 and 5.

## 10. Non-Functional Requirements
- API response time target: <500ms for standard list/detail endpoints under normal load.
- Pagination required on all list endpoints.
- Audit log for all create/update/delete operations.
- Database transaction handling for critical workflows (payroll run, convert applicant to employee).
- Unit and integration test coverage for core modules.

## 11. Migration and Deployment Requirements
- Use EF Core migrations for schema evolution.
- Keep SQL script for fresh install and disaster recovery.
- Add seed data for:
  - roles
  - leave types
  - sample admin user
- CI pipeline must run:
  - restore
  - build
  - test
  - migration validation

## 12. Backend Deliverables
- .NET 10 Web API project with layered architecture.
- EF Core entities, DbContext, repositories/services.
- JWT authentication and role authorization.
- SQL script for database/table creation.
- Swagger documentation.
- Postman collection.
- README for setup and run instructions.
