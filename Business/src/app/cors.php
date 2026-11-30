<?php

use Psr\Http\Message\ResponseInterface;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\RequestHandlerInterface;

$app->add(function (Request $request, RequestHandlerInterface $handler) use ($app): ResponseInterface {
    $origen = $request->getHeaderLine('Origin');
    $permitidos = array_map('trim', explode(',', $_ENV['CORS_ALLOWED_ORIGINS'] ?? 'http://localhost:4200'));
    $permitido = $origen !== '' && in_array($origen, $permitidos, true);

    if ($request->getMethod() === 'OPTIONS' && $permitido) {
        $response = $app->getResponseFactory()->createResponse(204);
    } else {
        $response = $handler->handle($request);
    }

    if (!$permitido) {
        return $response;
    }

    return $response
        ->withHeader('Access-Control-Allow-Origin', $origen)
        ->withHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
        ->withHeader('Access-Control-Allow-Headers', 'Accept, Authorization, Content-Type, Origin, X-Requested-With')
        ->withHeader('Vary', 'Origin');
});