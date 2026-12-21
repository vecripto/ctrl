import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent) },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./features/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', redirectTo: 'users', pathMatch: 'full' },
      {
        path: 'users',
        loadComponent: () =>
          import('./features/users/users-master-detail.component').then((m) => m.UsersMasterDetailComponent)
      },
      {
        path: 'roles',
        loadComponent: () =>
          import('./features/roles/roles-master-detail.component').then((m) => m.RolesMasterDetailComponent)
      },
      {
        path: 'clients',
        loadComponent: () =>
          import('./features/clients/clients-master-detail.component').then((m) => m.ClientsMasterDetailComponent)
      }
    ]
  },
  { path: '**', redirectTo: 'login' }
];
