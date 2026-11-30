<?php

namespace App\controllers;

use App\Models\Categoria;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Routing\RouteCollectorProxy;

$app->group('/api', function (RouteCollectorProxy $api) {

    $api->get('/prueba', function (Request $request, Response $response) {
        $this->get('eloquent');

        $datos = ['ok' => true, 'data' => Categoria::all()];
        $response->getBody()->write(json_encode($datos, JSON_UNESCAPED_UNICODE));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8');
    });
});