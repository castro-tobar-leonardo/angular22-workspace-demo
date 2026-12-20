# Angular Workspace Console (Demo)

Standalone Angular 22 demo application designed to integrate with a NestJS backend (JWT + workspace CRUD) and run autonomously locally using MSW (Mock Service Worker).

## Stack and Architecture

- **Frontend:** Angular 22 (Standalone components, `OnPush`, Reactive Forms, `inject()`, `APP_CONFIG` token).
- **State and auth:** In-memory Signals (`AuthService` and UI state). Storing the JWT in signals (rather than `localStorage`) reduces XSS exposure in demos and avoids manual subscription synchronization.
- **Mocking:** MSW (`src/mocks/handlers.ts`) to test login and CRUD flows without running NestJS.
- **Structure:**
  - `core`: auth, interceptor, config token.
  - `features`: login, workspace.
  - `shared`: shared components and utilities.

## Environment Configuration

Environment files are included to make the URL contract and flags explicit without exposing secrets.

### `src/environments/environment.development.ts`

```ts
export const environment = {
  production: false,
  enableMocks: true,
  apiBaseUrl: 'http://localhost:3000/api',
};
```

### `src/environments/environment.ts` (base / production)

```ts
export const environment = {
  production: true,
  enableMocks: false,
  apiBaseUrl: 'https://REPLACE_WITH_PRODUCTION_API_URL/api',
};
```

## Installation and Execution

```bash
npm install
npx ng serve
```

- **Mock mode (default in development):** `enableMocks: true` activates MSW before bootstrap to intercept `auth/login` and `workspace/items` (aligning the `/api` prefix with `HttpClient`).
- **Real backend mode:** set `enableMocks: false` and point `apiBaseUrl` to your NestJS instance with CORS enabled.

## Verification and Quality

```bash
npx ng build
```

```bash
npx ng test
```

## Notes and Commercial Scope

- **Contract and limitations:** current DTOs are a demo baseline; when connecting to the final NestJS backend, review field names, session refresh, and global error handling (`401`/`403`/`500`).
- **Covered in the repository:** frontend architecture, `Bearer` interceptor, and MSW mocks.
- **Pending for deployment:** CI/CD environment variables or runtime configuration.