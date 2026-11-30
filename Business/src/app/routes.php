<?php

namespace App\controllers;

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
});
