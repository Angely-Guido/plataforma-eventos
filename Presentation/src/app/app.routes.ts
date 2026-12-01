import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () =>
            import('./components/login-component/login-component').then((m) => m.LoginComponent),
    },
    {
        path: 'home',
        loadComponent: () =>
            import('./components/home-component/home-component').then((m) => m.HomeComponent),
    },
];