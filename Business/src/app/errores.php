<?php

use GuzzleHttp\Exception\ConnectException;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Exception\HttpException;
use JimTools\JwtAuth\Exceptions\AuthorizationException;

$mostrarDetalle = filter_var($_ENV['APP_DEBUG'] ?? false, FILTER_VALIDATE_BOOLEAN);

$errorMiddleware = $app->addErrorMiddleware($mostrarDetalle, true, true);

$errorMiddleware->setDefaultErrorHandler(
    function (Request $request, Throwable $e) use ($app, $mostrarDetalle) {
        if ($e instanceof HttpException) {
            $status = $e->getCode();
            $mensaje = match ($status) {
                404 => 'Recurso no encontrado.',
                405 => 'Método no permitido.',
                default => $e->getMessage(),
            };
        } elseif ($e instanceof AuthorizationException) {
            $status = 401;
            $mensaje = 'Token inválido o ausente.';
        } elseif ($e instanceof ConnectException) {
            $status = 502;
            $mensaje = 'El servicio de datos no está disponible.';
        } else {
            $status = 500;
            $mensaje = 'Error interno del servidor.';
        }

        $cuerpo = ['ok' => false, 'error' => $mensaje];
        if ($mostrarDetalle && $status === 500) {
            $cuerpo['detalle'] = $e->getMessage();
        }

        $response = $app->getResponseFactory()->createResponse($status);
        $response->getBody()->write(json_encode($cuerpo, JSON_UNESCAPED_UNICODE));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8');
    }
);