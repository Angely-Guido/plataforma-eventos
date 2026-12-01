<?php

namespace App\controllers;
use App\Middleware\RolMiddleware;
use App\Services\DataService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Routing\RouteCollectorProxy;

$app->group('/api', function (RouteCollectorProxy $api) {

    $api->get('/prueba', function (Request $request, Response $response) {
        $upstream = $this->get(DataService::class)->get('prueba');

        $response->getBody()->write((string) $upstream->getBody());

        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($upstream->getStatusCode());
    });

    $api->group('/auth', function (RouteCollectorProxy $endpoint) {
        $endpoint->post('/register', Auth::class . ':register');
        $endpoint->post('/login', Auth::class . ':login');
        $endpoint->post('/refresh', Auth::class . ':refresh');
        $endpoint->post('/logout', Auth::class . ':logout');
    });

    
    $api->group('/usuarios', function (RouteCollectorProxy $endpoint) {
        $endpoint->get('', Usuario::class . ':listar');
        $endpoint->get('/{id:[0-9]+}', Usuario::class . ':obtener');
        $endpoint->post('', Usuario::class . ':crear');
        $endpoint->put('/{id:[0-9]+}', Usuario::class . ':actualizar');
        $endpoint->patch('/{id:[0-9]+}/estado', Usuario::class . ':cambiarEstado');
    })->add(new RolMiddleware(['Administrador']));

    $api->group('/categorias', function (RouteCollectorProxy $endpoint) {
        $admin = new RolMiddleware(['Administrador']);

        $endpoint->get('', Categoria::class . ':listar');
        $endpoint->post('', Categoria::class . ':crear')->add($admin);
        $endpoint->put('/{id:[0-9]+}', Categoria::class . ':actualizar')->add($admin);
        $endpoint->delete('/{id:[0-9]+}', Categoria::class . ':eliminar')->add($admin);
    });

    $api->group('/lugares', function (RouteCollectorProxy $endpoint) {
        $admin = new RolMiddleware(['Administrador']);

        $endpoint->get('', Lugar::class . ':listar');
        $endpoint->post('', Lugar::class . ':crear')->add($admin);
        $endpoint->put('/{id:[0-9]+}', Lugar::class . ':actualizar')->add($admin);
        $endpoint->delete('/{id:[0-9]+}', Lugar::class . ':eliminar')->add($admin);
    });
    $api->group('/eventos', function (RouteCollectorProxy $endpoint) {
        $endpoint->get('', Evento::class . ':listar');
        $endpoint->get('/{id:[0-9]+}', Evento::class . ':obtener');
        $endpoint->post('', Evento::class . ':crear')
            ->add(new RolMiddleware(['Organizador']));
        $endpoint->put('/{id:[0-9]+}', Evento::class . ':actualizar')
            ->add(new RolMiddleware(['Organizador']));
        $endpoint->patch('/{id:[0-9]+}/publicar', Evento::class . ':publicar')
            ->add(new RolMiddleware(['Organizador']));
        $endpoint->patch('/{id:[0-9]+}/cancelar', Evento::class . ':cancelar')
            ->add(new RolMiddleware(['Organizador']));
        $endpoint->delete('/{id:[0-9]+}', Evento::class . ':eliminar')
            ->add(new RolMiddleware(['Organizador']));
        $endpoint->get('/{id:[0-9]+}/tipos-entrada', TipoEntrada::class . ':listar');
        $endpoint->post('/{id:[0-9]+}/tipos-entrada', TipoEntrada::class . ':crear')
            ->add(new RolMiddleware(['Organizador']));
        $endpoint->post('/{id:[0-9]+}/banner', Evento::class . ':subirBanner')
            ->add(new RolMiddleware(['Organizador']));
        $endpoint->get('/{id:[0-9]+}/ayudantes', Ayudante::class . ':listar')
            ->add(new RolMiddleware(['Organizador']));
        $endpoint->post('/{id:[0-9]+}/ayudantes', Ayudante::class . ':asignar')
            ->add(new RolMiddleware(['Organizador']));
        $endpoint->delete('/{id:[0-9]+}/ayudantes/{idAyudante:[0-9]+}', Ayudante::class . ':quitar')
            ->add(new RolMiddleware(['Organizador']));
    });

    $api->group('/tipos-entrada', function (RouteCollectorProxy $endpoint) {
        $endpoint->put('/{id:[0-9]+}', TipoEntrada::class . ':actualizar');
        $endpoint->delete('/{id:[0-9]+}', TipoEntrada::class . ':eliminar');
    })->add(new RolMiddleware(['Organizador']));

    $api->group('/entradas', function (RouteCollectorProxy $endpoint) {
        $endpoint->post('', Entrada::class . ':comprar');
        $endpoint->get('/mias', Entrada::class . ':mias');
        $endpoint->patch('/{id:[0-9]+}/cancelar', Entrada::class . ':cancelar');
    })->add(new RolMiddleware(['Cliente']));

    $api->post('/entradas/validar', Entrada::class . ':validar')
        ->add(new RolMiddleware(['Organizador', 'Ayudante']));

    $api->get('/ayudantes', Ayudante::class . ':disponibles')
        ->add(new RolMiddleware(['Organizador']));

    $api->get('/mis-eventos', Evento::class . ':misEventos')
        ->add(new RolMiddleware(['Organizador', 'Ayudante']));

    $reportes = new RolMiddleware(['Administrador', 'Organizador']);

    $api->get('/dashboard', Reporte::class . ':dashboard')->add($reportes);

    $api->group('/reportes', function (RouteCollectorProxy $endpoint) {
        $endpoint->get('/entradas-por-periodo', Reporte::class . ':entradasPorPeriodo');
        $endpoint->get('/ingresos-por-evento', Reporte::class . ':ingresosPorEvento');
        $endpoint->get('/ventas-por-tipo', Reporte::class . ':ventasPorTipo');
        $endpoint->get('/asistencia', Reporte::class . ':asistencia');
    })->add($reportes);
});
