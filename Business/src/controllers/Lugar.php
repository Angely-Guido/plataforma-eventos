<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use App\Validators\LugarValidator;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Lugar
{
    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response): Response {
        $params = $request->getQueryParams();

        $upstream = $this->datos()->get('lugares', [
            'pagina' => $params['pagina'] ?? 1,
            'limite' => $params['limite'] ?? 10,
        ]);

        return $this->reenviar($response, $upstream);
    }

    public function crear(Request $request, Response $response): Response {
        $datos = (array) $request->getParsedBody();

        $errores = (new LugarValidator())->validate($datos);
        if ($errores !== []) {
            return $this->invalido($response, $errores);
        }

        $upstream = $this->datos()->post('lugares', $this->campos($datos));

        return $this->reenviar($response, $upstream);
    }

    public function actualizar(Request $request, Response $response, array $args): Response {
        $datos = (array) $request->getParsedBody();

        $errores = (new LugarValidator())->validate($datos);
        if ($errores !== []) {
            return $this->invalido($response, $errores);
        }

        $upstream = $this->datos()->put('lugares/' . $args['id'], $this->campos($datos));

        return $this->reenviar($response, $upstream);
    }

    public function eliminar(Request $request, Response $response, array $args): Response {
        $upstream = $this->datos()->delete('lugares/' . $args['id']);

        return $this->reenviar($response, $upstream);
    }

    private function campos(array $datos): array {
        return [
            'nombre'    => $datos['nombre'],
            'direccion' => $datos['direccion'],
            'capacidad' => $datos['capacidad'],
        ];
    }

    private function datos(): DataService {
        return $this->container->get(DataService::class);
    }

    private function reenviar(Response $response, Response $upstream): Response {
        $response->getBody()->write((string) $upstream->getBody());

        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($upstream->getStatusCode());
    }

    private function invalido(Response $response, array $errores): Response {
        $payload = ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores];
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus(422);
    }
}