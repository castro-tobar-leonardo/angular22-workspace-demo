import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { appConfig } from './app/app.config';
import { environment } from './environments/environment';

async function enableMocking(): Promise<void> {
  if (!environment.enableMocks) {
    return;
  }

  const { worker } = await import('./mocks/browser');
  await worker.start();
}

enableMocking()
  .then(() => bootstrapApplication(App, appConfig))
  .catch((err) => console.error(err));