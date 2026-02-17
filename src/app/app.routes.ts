// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { UploadComponent } from './upload/upload'; // Assurez-vous que c'est le bon import

export const routes: Routes = [
  { path: '', component: UploadComponent }, // Page d'accueil
  { path: 'upload', component: UploadComponent },
  // Ajoutez d'autres routes si nécessaire
];