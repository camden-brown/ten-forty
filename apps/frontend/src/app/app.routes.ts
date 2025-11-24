import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'd3',
    pathMatch: 'full',
  },
  {
    path: 'd3',
    loadComponent: () => import('./globe/globe.component').then((m) => m.GlobeComponent),
  },
  {
    path: 'mapbox',
    loadComponent: () =>
      import('./mapbox-globe/mapbox-globe.component').then((m) => m.MapboxGlobeComponent),
  },
];
