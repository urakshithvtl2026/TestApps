import { Injectable, signal } from '@angular/core';
import { BaseMockService } from '../../core/services/base-mock.service';
import { Department, Position } from '../../shared/models/employee.model';
import { MOCK_DEPARTMENTS, MOCK_POSITIONS } from '../../mock-data/departments.data';

@Injectable({ providedIn: 'root' })
export class OrganizationService extends BaseMockService<Department> {
  private positions = signal<Position[]>(MOCK_POSITIONS);

  constructor() {
    super('departments', MOCK_DEPARTMENTS);
  }

  async getPositions(): Promise<Position[]> {
    await this.delay();
    return [...this.positions()];
  }

  async createPosition(payload: Omit<Position, 'id'>): Promise<Position> {
    await this.delay();
    const pos: Position = { ...payload, id: this.generateId() };
    this.positions.update(items => [...items, pos]);
    return pos;
  }

  async updatePosition(id: string, payload: Partial<Position>): Promise<Position | null> {
    await this.delay();
    let updated: Position | null = null;
    this.positions.update(items => items.map(p => {
      if (p.id === id) { updated = { ...p, ...payload, id }; return updated!; }
      return p;
    }));
    return updated;
  }
}
