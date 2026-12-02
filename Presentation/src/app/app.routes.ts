import { Routes } from '@angular/router';

import { authGuard } from './shared/helpers/guards/auth-guard';
import { Roles } from './shared/models/roles';

export const routes: Routes = [
    { path: '', redirectTo: 'home', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () =>
            import('./components/login-component/login-component').then((m) => m.LoginComponent),
    },
    {
        path: 'home',
        canActivate: [authGuard],
        data: { roles: [Roles.Administrador, Roles.Organizador, Roles.Ayudante, Roles.Cliente] },
        loadComponent: () =>
            import('./components/home-component/home-component').then((m) => m.HomeComponent),
    },

    {
        path: 'registro',
        loadComponent: () =>
            import('./components/registro-component/registro-component').then((m) => m.RegistroComponent),
    },
    {
        path: 'catalogo',
        canActivate: [authGuard],
        data: { roles: [Roles.Administrador, Roles.Organizador, Roles.Ayudante, Roles.Cliente] },
        loadComponent: () =>
            import('./components/catalogo-component/catalogo-component').then((m) => m.CatalogoComponent),
    },
        {
        path: 'eventos/:id',
        canActivate: [authGuard],
        data: { roles: [Roles.Administrador, Roles.Organizador, Roles.Ayudante, Roles.Cliente] },
        loadComponent: () =>
            import('./components/evento-detalle-component/evento-detalle-component').then((m) => m.EventoDetalleComponent),
    },
    {
        path: 'mis-entradas',
        canActivate: [authGuard],
        data: { roles: [Roles.Cliente] },
        loadComponent: () =>
            import('./components/mis-entradas-component/mis-entradas-component').then((m) => m.MisEntradasComponent),
    },
    {
        path: 'mis-eventos',
        canActivate: [authGuard],
        data: { roles: [Roles.Organizador, Roles.Ayudante] },
        loadComponent: () =>
            import('./components/mis-eventos-component/mis-eventos-component').then((m) => m.MisEventosComponent),
    },
    {
        path: 'mis-eventos/:id/tipos',
        canActivate: [authGuard],
        data: { roles: [Roles.Organizador] },
        loadComponent: () =>
            import('./components/tipos-entrada-component/tipos-entrada-component').then((m) => m.TiposEntradaComponent),
    },
    {
        path: 'ayudantes',
        canActivate: [authGuard],
        data: { roles: [Roles.Organizador] },
        loadComponent: () =>
            import('./components/ayudantes-component/ayudantes-component').then((m) => m.AyudantesComponent),
    },

    {
        path: 'dashboard',
        canActivate: [authGuard],
        data: { roles: [Roles.Administrador, Roles.Organizador] },
        loadComponent: () =>
            import('./components/dashboard-component/dashboard-component').then((m) => m.DashboardComponent),
    },

    {
        path: 'reportes',
        canActivate: [authGuard],
        data: { roles: [Roles.Administrador, Roles.Organizador] },
        loadComponent: () =>
            import('./components/reportes-component/reportes-component').then((m) => m.ReportesComponent),
    },
    {
        path: 'usuarios',
        canActivate: [authGuard],
        data: { roles: [Roles.Administrador] },
        loadComponent: () =>
            import('./components/usuarios-component/usuarios-component').then((m) => m.UsuariosComponent),
    },
    {
        path: 'categorias',
        canActivate: [authGuard],
        data: { roles: [Roles.Administrador] },
        loadComponent: () =>
            import('./components/categorias-component/categorias-component').then((m) => m.CategoriasComponent),
    },
    {
        path: 'lugares',
        canActivate: [authGuard],
        data: { roles: [Roles.Administrador] },
        loadComponent: () =>
            import('./components/lugares-component/lugares-component').then((m) => m.LugaresComponent),
    },
    {
        path: 'escanear',
        canActivate: [authGuard],
        data: { roles: [Roles.Organizador, Roles.Ayudante] },
        loadComponent: () =>
            import('./components/escanear-component/escanear-component').then((m) => m.EscanearComponent),
    },
    {
        path: 'error403',
        loadComponent: () =>
            import('./components/error403-component/error403-component').then((m) => m.Error403Component),
    },
    {
        path: '**',
        loadComponent: () =>
            import('./components/error404-component/error404-component').then((m) => m.Error404Component),
    },
];