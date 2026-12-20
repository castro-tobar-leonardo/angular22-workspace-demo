import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import {
  WorkspaceItem,
  WorkspaceListResponse,
} from './models/workspace-item.models';
import { WorkspaceService } from './services/workspace.service';
import { WorkspaceComponent } from './workspace.component';

describe('WorkspaceComponent', () => {
  let component: WorkspaceComponent;
  let list: ReturnType<typeof vi.fn>;
  let create: ReturnType<typeof vi.fn>;
  let update: ReturnType<typeof vi.fn>;
  let remove: ReturnType<typeof vi.fn>;
  let clearSession: ReturnType<typeof vi.fn>;
  let navigate: ReturnType<typeof vi.fn>;

  const items: WorkspaceItem[] = [
    {
      id: 'item-1',
      title: 'Arquitectura Angular',
      status: 'active',
      updatedAt: '2026-12-18T14:30:00.000Z',
    },
    {
      id: 'item-2',
      title: 'Pipeline CI/CD',
      status: 'draft',
      updatedAt: '2026-12-15T09:15:00.000Z',
    },
  ];

  beforeEach(async () => {
    list = vi.fn();
    create = vi.fn();
    update = vi.fn();
    remove = vi.fn();
    clearSession = vi.fn();
    navigate = vi.fn().mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [WorkspaceComponent],
      providers: [
        {
          provide: WorkspaceService,
          useValue: { list, create, update, remove },
        },
        {
          provide: AuthService,
          useValue: {
            user: signal({
              id: 'user-1',
              email: 'user@example.com',
              roles: ['user'],
            }),
            clearSession,
          },
        },
        {
          provide: Router,
          useValue: { navigate },
        },
      ],
    }).compileComponents();

    component = TestBed.createComponent(WorkspaceComponent).componentInstance;
  });

  it('should load items and apply search and status filters', () => {
    const response: WorkspaceListResponse = {
      items,
      total: items.length,
    };
    list.mockReturnValue(of(response));

    component.ngOnInit();

    expect(component.items()).toEqual(items);
    expect(component.loading()).toBe(false);

    component.search.set('arquitectura');
    component.statusFilter.set('active');
    expect(component.filteredItems()).toEqual([items[0]]);

    component.statusFilter.set('draft');
    expect(component.filteredItems()).toEqual([]);
  });

  it('should show a load error when the API fails', () => {
    list.mockReturnValue(throwError(() => new Error('API unavailable')));

    component.ngOnInit();

    expect(component.loading()).toBe(false);
    expect(component.errorMessage()).toBe(
      'No se pudieron cargar los registros desde la API.',
    );
  });

  it('should create a new item', () => {
    const saved: WorkspaceItem = {
      id: 'item-3',
      title: 'Nueva tarea',
      status: 'active',
      updatedAt: '2026-12-19T20:00:00.000Z',
    };
    create.mockReturnValue(of(saved));
    component.form.setValue({
      title: saved.title,
      status: saved.status,
    });

    component.saveItem();

    expect(create).toHaveBeenCalledWith({
      title: saved.title,
      status: saved.status,
    });
    expect(component.items()).toEqual([saved]);
    expect(component.saving()).toBe(false);
  });

  it('should update the item currently being edited', () => {
    component.items.set(items);
    component.startEdit(items[0]);
    component.form.setValue({
      title: 'Arquitectura actualizada',
      status: 'archived',
    });
    const saved: WorkspaceItem = {
      ...items[0],
      title: 'Arquitectura actualizada',
      status: 'archived',
    };
    update.mockReturnValue(of(saved));

    component.saveItem();

    expect(update).toHaveBeenCalledWith(items[0].id, {
      title: 'Arquitectura actualizada',
      status: 'archived',
    });
    expect(component.items()).toEqual([saved, items[1]]);
    expect(component.editingId()).toBeNull();
  });

  it('should delete an item', () => {
    component.items.set(items);
    remove.mockReturnValue(of(undefined));

    component.deleteItem(items[0].id);

    expect(remove).toHaveBeenCalledWith(items[0].id);
    expect(component.items()).toEqual([items[1]]);
  });

  it('should clear the session and navigate to login on logout', () => {
    component.logout();

    expect(clearSession).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
