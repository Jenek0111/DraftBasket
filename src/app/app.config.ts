import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getAuth, provideAuth } from '@angular/fire/auth';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getStorage, provideStorage } from '@angular/fire/storage';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),

    provideFirebaseApp(() => initializeApp({
      apiKey: "AIzaSyBuWtTvErmVEdx6F8xIBZ0l_TmczXkZDZ0",
    authDomain: "basketdraft-f6cf8.firebaseapp.com",
    projectId: "basketdraft-f6cf8",
    storageBucket: "basketdraft-f6cf8.firebasestorage.app",
    messagingSenderId: "701694714100",
    appId: "1:701694714100:web:bf5487b5047a94db747ea1"
    })),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
    provideStorage(() => getStorage()),
  ]
};
