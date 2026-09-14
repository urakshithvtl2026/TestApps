import { signal } from '@angular/core';
import { environment } from '../../../environments/environment';

export interface HasId {
  id: string;
}

export abstract class BaseMockService<T extends HasId> {
  protected storageKey: string;
  protected data = signal<T[]>([]);

  constructor(storageKey: string, seedData: T[]) {
    this.storageKey = `hrms_mock_${storageKey}`;
    this.loadData(seedData);
  }

  private loadData(seedData: T[]): void {
    const stored = localStorage.getItem(this.storageKey);
    if (stored) {
      try {
        this.data.set(JSON.parse(stored));
      } catch {
        this.data.set(seedData);
        this.persist();
      }
    } else {
      this.data.set(seedData);
      this.persist();
    }
  }

  protected persist(): void {
    localStorage.setItem(this.storageKey, JSON.stringify(this.data()));
  }

  protected delay(): Promise<void> {
    const ms = environment.mockDelay.min +
      Math.random() * (environment.mockDelay.max - environment.mockDelay.min);
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async list(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    sortBy?: string;
    sortDir?: 'asc' | 'desc';
    filters?: Record<string, any>;
  }): Promise<{ data: T[]; total: number; page: number; pageSize: number; totalPages: number }> {
    await this.delay();
    let items = [...this.data()];

    // Search
    if (params?.search) {
      const q = params.search.toLowerCase();
      items = items.filter(item =>
        Object.values(item).some(v =>
          typeof v === 'string' && v.toLowerCase().includes(q)
        )
      );
    }

    // Filters
    if (params?.filters) {
      for (const [key, value] of Object.entries(params.filters)) {
        if (value !== null && value !== undefined && value !== '') {
          items = items.filter(item => (item as any)[key] === value);
        }
      }
    }

    // Sort
    if (params?.sortBy) {
      const dir = params.sortDir === 'desc' ? -1 : 1;
      items.sort((a, b) => {
        const aVal = (a as any)[params.sortBy!];
        const bVal = (b as any)[params.sortBy!];
        if (aVal < bVal) return -1 * dir;
        if (aVal > bVal) return 1 * dir;
        return 0;
      });
    }

    const total = items.length;
    const page = params?.page ?? 1;
    const pageSize = params?.pageSize ?? 10;
    const totalPages = Math.ceil(total / pageSize);
    const start = (page - 1) * pageSize;
    items = items.slice(start, start + pageSize);

    return { data: items, total, page, pageSize, totalPages };
  }

  async getById(id: string): Promise<T | null> {
    await this.delay();
    return this.data().find(item => item.id === id) ?? null;
  }

  async create(payload: Omit<T, 'id'>): Promise<T> {
    await this.delay();
    const newItem = { ...payload, id: this.generateId() } as T;
    this.data.update(items => [...items, newItem]);
    this.persist();
    return newItem;
  }

  async update(id: string, payload: Partial<T>): Promise<T | null> {
    await this.delay();
    let updated: T | null = null;
    this.data.update(items =>
      items.map(item => {
        if (item.id === id) {
          updated = { ...item, ...payload, id };
          return updated!;
        }
        return item;
      })
    );
    this.persist();
    return updated;
  }

  async remove(id: string): Promise<boolean> {
    await this.delay();
    const before = this.data().length;
    this.data.update(items => items.filter(item => item.id !== id));
    this.persist();
    return this.data().length < before;
  }

  protected generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
}
