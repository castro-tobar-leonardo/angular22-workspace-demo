import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { WorkspaceService } from './services/workspace.service';
import { WorkspaceItem, WorkspaceItemStatus } from './models/workspace-item.models';

@Component({
  selector: 'app-workspace',
  imports: [ReactiveFormsModule],
  templateUrl: './workspace.component.html',
  styleUrl: './workspace.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkspaceComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly workspaceService = inject(WorkspaceService);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  readonly items = signal<WorkspaceItem[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly search = signal('');
  readonly statusFilter = signal<WorkspaceItemStatus | 'all'>('all');
  readonly editingId = signal<string | null>(null);

  readonly user = this.authService.user;

  readonly filteredItems = computed(() => {
    const term = this.search().trim().toLowerCase();
    const status = this.statusFilter();

    return this.items().filter((item) => {
      const matchesStatus = status === 'all' || item.status === status;
      const matchesTerm = !term || item.title.toLowerCase().includes(term);
      return matchesStatus && matchesTerm;
    });
  });

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    status: ['active' as WorkspaceItemStatus, [Validators.required]],
  });

  ngOnInit(): void {
    this.loadItems();
  }

  loadItems(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.workspaceService
      .list()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.loading.set(false)),
      )
      .subscribe({
        next: (res) => this.items.set(res.items),
        error: () => this.errorMessage.set('No se pudieron cargar los registros desde la API.'),
      });
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.search.set(target.value);
  }

  onStatusChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.statusFilter.set(target.value as WorkspaceItemStatus | 'all');
  }

  startEdit(item: WorkspaceItem): void {
    this.editingId.set(item.id);
    this.form.setValue({
      title: item.title,
      status: item.status,
    });
  }

  cancelEdit(): void {
    this.editingId.set(null);
    this.form.reset({ title: '', status: 'active' });
  }

  saveItem(): void {
    this.errorMessage.set(null);

    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }

    const dto = this.form.getRawValue();
    const currentId = this.editingId();
    this.saving.set(true);

    const request$ = currentId
      ? this.workspaceService.update(currentId, dto)
      : this.workspaceService.create(dto);

    request$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (saved) => {
          if (currentId) {
            this.items.update((list) => list.map((row) => (row.id === currentId ? saved : row)));
          } else {
            this.items.update((list) => [saved, ...list]);
          }
          this.cancelEdit();
        },
        error: () => this.errorMessage.set('Error al guardar el registro.'),
      });
  }

  deleteItem(id: string): void {
    this.errorMessage.set(null);

    this.workspaceService
      .remove(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.items.update((list) => list.filter((row) => row.id !== id));
          if (this.editingId() === id) {
            this.cancelEdit();
          }
        },
        error: () => this.errorMessage.set('No se pudo eliminar el registro.'),
      });
  }

  logout(): void {
    this.authService.clearSession();
    void this.router.navigate(['/login']);
  }
}