# Angular Workspace Console (Demo)

Aplicación *standalone* en Angular 22 demo, diseñada para integrarse con un backend NestJS (JWT + CRUD de workspace) y ejecutarse de forma autónoma en local mediante MSW (*Mock Service Worker*).

## Stack y arquitectura

- **Frontend:** Angular 22 (*Standalone components*, `OnPush`, *Reactive Forms*, `inject()`, `APP_CONFIG` token).
- **Estado y auth:** *Signals* en memoria (`AuthService` y estado de UI). Guardar el JWT en *signals* (y no en `localStorage`) reduce exposición ante XSS en demos y evita sincronización manual de suscripciones.
- **Mocking:** MSW (`src/mocks/handlers.ts`) para probar login y CRUD sin levantar NestJS.
- **Estructura:**
  - `core`: auth, interceptor, *config token*.
  - `features`: login, workspace.
  - `shared`: componentes y utilidades compartidas.

## Configuración de entorno

Se incluyen archivos de entorno para dejar claro el contrato de URLs y *flags* sin exponer secretos.

### `src/environments/environment.development.ts`

```ts
export const environment = {
  production: false,
  enableMocks: true,
  apiBaseUrl: 'http://localhost:3000/api',
};
```

### `src/environments/environment.ts` (base / producción)

```ts
export const environment = {
  production: true,
  enableMocks: false,
  apiBaseUrl: 'https://REPLACE_WITH_PRODUCTION_API_URL/api',
};
```

## Instalación y ejecución

```bash
npm install
npx ng serve
```

- **Modo mock (por defecto en desarrollo):** `enableMocks: true` activa MSW antes del *bootstrap* para interceptar `auth/login` y `workspace/items` (alineando el prefijo `/api` con `HttpClient`).
- **Modo backend real:** cambia `enableMocks: false` y apunta `apiBaseUrl` a tu instancia de NestJS con CORS habilitado.

## Verificación y calidad

```bash
npx ng build
```

> Añade aquí los comandos de pruebas unitarias y *e2e* cuando estén cerrados, además de un GIF o captura del flujo **Login → Workspace**.

## Notas y alcance comercial

- **Contrato y limitaciones:** los DTOs actuales son base de demostración; al conectar el NestJS definitivo conviene revisar nombres de campos, refresco de sesión y manejo global de errores (`401`/`403`/`500`).
- **Cubierto en el repositorio:** arquitectura frontend, interceptor `Bearer` y *mocks* con MSW.
- **Pendiente para despliegue:** variables de entorno en CI/CD o configuración en *runtime*.