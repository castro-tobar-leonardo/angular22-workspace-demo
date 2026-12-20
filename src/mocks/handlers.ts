import { delay, http, HttpResponse } from 'msw';
import type {
  CreateWorkspaceItemDto,
  UpdateWorkspaceItemDto,
  WorkspaceItem,
  WorkspaceItemStatus,
} from '../app/features/workspace/models/workspace-item.models';
import type { LoginResponse } from '../app/core/auth/auth.models';

const API_BASE = 'http://localhost:3000';

let itemsStore: WorkspaceItem[] = [
  {
    id: 'ws-101',
    title: 'Diseño de arquitectura NestJS + Angular Signals',
    status: 'active',
    updatedAt: '2026-12-18T14:30:00.000Z',
  },
  {
    id: 'ws-102',
    title: 'Pipeline de CI/CD y pruebas de carga JMeter',
    status: 'draft',
    updatedAt: '2026-12-15T09:15:00.000Z',
  },
  {
    id: 'ws-103',
    title: 'Migración módulo legado de reportes',
    status: 'archived',
    updatedAt: '2026-11-29T18:00:00.000Z',
  },
];

function hasBearerToken(request: Request): boolean {
  const authHeader = request.headers.get('Authorization');
  return Boolean(authHeader && authHeader.startsWith('Bearer '));
}

export const handlers = [
  // Auth: POST /api/auth/login
  http.post(`${API_BASE}/auth/login`, async ({ request }) => {
    await delay(300);

    const body = (await request.json().catch(() => null)) as {
      email?: string;
      password?: string;
    } | null;

    if (!body?.email || !body?.password) {
      return HttpResponse.json(
        { message: 'Email and password are required' },
        { status: 400 },
      );
    }

    if (body.password.length < 6) {
      return HttpResponse.json(
        { message: 'Invalid credentials' },
        { status: 401 },
      );
    }

    const response: LoginResponse = {
      accessToken: 'mock-jwt-token-portfolio-demo',
      user: {
        id: 'usr-01',
        email: body.email,
        roles: ['user'],
      },
    };

    return HttpResponse.json(response, { status: 200 });
  }),

  // Workspace: GET /api/workspace/items
  http.get(`${API_BASE}/workspace/items`, async ({ request }) => {
    await delay(250);

    if (!hasBearerToken(request)) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const url = new URL(request.url);
    const search = (url.searchParams.get('search') ?? '').trim().toLowerCase();
    const status = (url.searchParams.get('status') ?? 'all') as
      | WorkspaceItemStatus
      | 'all';

    const filtered = itemsStore.filter((item) => {
      const matchesStatus = status === 'all' || item.status === status;
      const matchesSearch = !search || item.title.toLowerCase().includes(search);
      return matchesStatus && matchesSearch;
    });

    return HttpResponse.json(
      {
        items: filtered,
        total: filtered.length,
      },
      { status: 200 },
    );
  }),

  // Workspace: POST /api/workspace/items
  http.post(`${API_BASE}/workspace/items`, async ({ request }) => {
    await delay(250);

    if (!hasBearerToken(request)) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const dto = (await request.json()) as CreateWorkspaceItemDto;
    const newItem: WorkspaceItem = {
      id: `ws-${Date.now()}`,
      title: dto.title.trim(),
      status: dto.status,
      updatedAt: new Date().toISOString(),
    };

    itemsStore = [newItem, ...itemsStore];
    return HttpResponse.json(newItem, { status: 201 });
  }),

  // Workspace: PATCH /api/workspace/items/:id
  http.patch(`${API_BASE}/workspace/items/:id`, async ({ params, request }) => {
    await delay(250);

    if (!hasBearerToken(request)) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const id = String(params['id']);
    const index = itemsStore.findIndex((item) => item.id === id);

    if (index === -1) {
      return HttpResponse.json({ message: 'Item not found' }, { status: 404 });
    }

    const dto = (await request.json()) as UpdateWorkspaceItemDto;
    const updated: WorkspaceItem = {
      ...itemsStore[index],
      ...dto,
      title: dto.title !== undefined ? dto.title.trim() : itemsStore[index].title,
      updatedAt: new Date().toISOString(),
    };

    itemsStore = itemsStore.map((item, i) => (i === index ? updated : item));
    return HttpResponse.json(updated, { status: 200 });
  }),

  http.delete(`${API_BASE}/workspace/items/:id`, async ({ params, request }) => {
    await delay(200);

    if (!hasBearerToken(request)) {
      return HttpResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const id = String(params['id']);
    const exists = itemsStore.some((item) => item.id === id);

    if (!exists) {
      return HttpResponse.json({ message: 'Item not found' }, { status: 404 });
    }

    itemsStore = itemsStore.filter((item) => item.id !== id);
    return new HttpResponse(null, { status: 204 });
  }),
];