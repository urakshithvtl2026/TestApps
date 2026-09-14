import { Injectable } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { Employee, Department, Position } from '../../shared/models/employee.model';
import { MOCK_EMPLOYEES } from '../../mock-data/employees.data';
import { MOCK_DEPARTMENTS, MOCK_POSITIONS } from '../../mock-data/departments.data';

@Injectable({ providedIn: 'root' })
export class EmployeeService extends BaseMockService<Employee> {
  private departments = MOCK_DEPARTMENTS;
  private positions = MOCK_POSITIONS;

  constructor() {
    super('employees', MOCK_EMPLOYEES);
  }

  getDepartments(): Department[] {
    return this.departments;
  }

  getPositions(): Position[] {
    return this.positions;
  }

  getDepartmentName(id: string): string {
    return this.departments.find(d => d.id === id)?.name ?? 'Unknown';
  }

  getPositionTitle(id: string): string {
    return this.positions.find(p => p.id === id)?.title ?? 'Unknown';
  }
}
