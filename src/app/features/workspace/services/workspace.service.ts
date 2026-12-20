import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { APP_CONFIG } from '../../../core/config/app-config.token';
import {
  CreateWorkspaceItemDto,
  UpdateWorkspaceItemDto,
  WorkspaceItem,
  WorkspaceItemStatus,
  WorkspaceListResponse,
} from '../models/workspace-item.models';

export interface WorkspaceQuery {
  search?: string;
  status?: WorkspaceItemStatus | 'all';
}

@Injectable({ providedIn: 'root' })
export class WorkspaceService {
  private readonly http = inject(HttpClient);
  private readonly config = inject(APP_CONFIG);
  private readonly baseUrl = `${this.config.apiBaseUrl}/workspace/items`;

  list(query?: WorkspaceQuery): Observable<WorkspaceListResponse> {
    let params = new HttpParams();
    if (query?.search?.trim()) {
      params = params.set('search', query.search.trim());
    }
    if (query?.status && query.status !== 'all') {
      params = params.set('status', query.status);
    }
    return this.http.get<WorkspaceListResponse>(this.baseUrl, { params });
  }

  create(dto: CreateWorkspaceItemDto): Observable<WorkspaceItem> {
    return this.http.post<WorkspaceItem>(this.baseUrl, dto);
  }

  update(id: string, dto: UpdateWorkspaceItemDto): Observable<WorkspaceItem> {
    return this.http.patch<WorkspaceItem>(`${this.baseUrl}/${id}`, dto);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}