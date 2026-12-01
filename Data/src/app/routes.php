<?php

namespace App\controllers;

use App\Models\Categoria as CategoriaModel;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Routing\RouteCollectorProxy;

$app->group('/api', function (RouteCollectorProxy $api) {

    $api->get('/prueba', function (Request $request, Response $response) {
        $this->get('eloquent');

        $datos = ['ok' => true, 'data' => CategoriaModel::all()];
        $response->getBody()->write(json_encode($datos, JSON_UNESCAPED_UNICODE));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8');
    });

    $api->group('/auth', function (RouteCollectorProxy $endpoint) {
        $endpoint->post('/credenciales', Auth::class . ':credenciales');
        $endpoint->post('/registro', Auth::class . ':registrar');
        $endpoint->put('/refresh/{id:[0-9]+}', Auth::class . ':guardarRefresh');
        $endpoint->post('/refresh/{id:[0-9]+}/verificar', Auth::class . ':verificarRefresh');
    });

    
    $api->group('/usuarios', function (RouteCollectorProxy $endpoint) {
        $endpoint->get('', Usuario::class . ':listar');
        $endpoint->get('/{id:[0-9]+}', Usuario::class . ':obtener');
        $endpoint->post('', Usuario::class . ':crear');
        $endpoint->put('/{id:[0-9]+}', Usuario::class . ':actualizar');
        $endpoint->patch('/{id:[0-9]+}/estado', Usuario::class . ':cambiarEstado');
    });

    $api->group('/categorias', function (RouteCollectorProxy $endpoint) {
        $endpoint->get('', Categoria::class . ':listar');
        $endpoint->post('', Categoria::class . ':crear');
        $endpoint->put('/{id:[0-9]+}', Categoria::class . ':actualizar');
        $endpoint->delete('/{id:[0-9]+}', Categoria::class . ':eliminar');
    });

    $api->group('/lugares', function (RouteCollectorProxy $endpoint) {
        $endpoint->get('', Lugar::class . ':listar');
        $endpoint->post('', Lugar::class . ':crear');
        $endpoint->put('/{id:[0-9]+}', Lugar::class . ':actualizar');
        $endpoint->delete('/{id:[0-9]+}', Lugar::class . ':eliminar');
    });

    $api->get('/ayudantes', Ayudante::class . ':disponibles');

    $api->group('/eventos', function (RouteCollectorProxy $endpoint) {
        $endpoint->get('', Evento::class . ':listar');
        $endpoint->get('/{id:[0-9]+}', Evento::class . ':obtener');
        $endpoint->get('/organizador/{id:[0-9]+}', Evento::class . ':delOrganizador');
        $endpoint->get('/ayudante/{id:[0-9]+}', Evento::class . ':delAyudante');
        $endpoint->post('', Evento::class . ':crear');
        $endpoint->put('/{id:[0-9]+}', Evento::class . ':actualizar');
        $endpoint->patch('/{id:[0-9]+}/publicar', Evento::class . ':publicar');
        $endpoint->patch('/{id:[0-9]+}/cancelar', Evento::class . ':cancelar');
        $endpoint->delete('/{id:[0-9]+}', Evento::class . ':eliminar');
        $endpoint->get('/{id:[0-9]+}/tipos-entrada', TipoEntrada::class . ':listar');
        $endpoint->post('/{id:[0-9]+}/tipos-entrada', TipoEntrada::class . ':crear');
        $endpoint->patch('/{id:[0-9]+}/banner', Evento::class . ':guardarBanner');
        $endpoint->get('/{id:[0-9]+}/ayudantes', Ayudante::class . ':listar');
        $endpoint->post('/{id:[0-9]+}/ayudantes', Ayudante::class . ':asignar');
        $endpoint->delete('/{id:[0-9]+}/ayudantes/{idAyudante:[0-9]+}', Ayudante::class . ':quitar');
    });

    $api->group('/tipos-entrada', function (RouteCollectorProxy $endpoint) {
        $endpoint->get('/{id:[0-9]+}', TipoEntrada::class . ':obtener');
        $endpoint->put('/{id:[0-9]+}', TipoEntrada::class . ':actualizar');
        $endpoint->delete('/{id:[0-9]+}', TipoEntrada::class . ':eliminar');
    });

    $api->group('/entradas', function (RouteCollectorProxy $endpoint) {
        $endpoint->post('', Entrada::class . ':comprar');
        $endpoint->get('/cliente/{id:[0-9]+}', Entrada::class . ':delCliente');
        $endpoint->patch('/{id:[0-9]+}/cancelar', Entrada::class . ':cancelar');
        $endpoint->post('/validar', Entrada::class . ':validar');
    });

    $api->get('/dashboard', Reporte::class . ':dashboard');

    $api->group('/reportes', function (RouteCollectorProxy $endpoint) {
        $endpoint->get('/entradas-por-periodo', Reporte::class . ':entradasPorPeriodo');
        $endpoint->get('/ingresos-por-evento', Reporte::class . ':ingresosPorEvento');
        $endpoint->get('/ventas-por-tipo', Reporte::class . ':ventasPorTipo');
        $endpoint->get('/asistencia', Reporte::class . ':asistencia');
    });
});