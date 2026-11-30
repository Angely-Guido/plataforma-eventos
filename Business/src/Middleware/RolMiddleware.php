<?php

declare(strict_types=1);

namespace App\Middleware;

use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Server\MiddlewareInterface;
use Psr\Http\Server\RequestHandlerInterface;
use Slim\Psr7\Response as SlimResponse;

final class RolMiddleware implements MiddlewareInterface {
    public function __construct(private array $roles) {}

    public function process(Request $request, RequestHandlerInterface $handler): Response {
        $token = (array) $request->getAttribute('token');
        $rol = (string) ($token['rol'] ?? '');

        if (!in_array($rol, $this->roles, true)) {
            $response = new SlimResponse(403);
            $response->getBody()->write(json_encode(
                ['ok' => false, 'error' => 'No tiene permiso para esta acción.'],
                JSON_UNESCAPED_UNICODE
            ));

            return $response->withHeader('Content-Type', 'application/json; charset=utf-8');
        }

        return $handler->handle($request);
    }
}