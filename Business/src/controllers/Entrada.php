<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use App\Validators\CompraValidator;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Validators\ValidacionValidator;

final class Entrada {

    public function __construct(private ContainerInterface $container) {}

    public function comprar(Request $request, Response $response): Response {
        $idCliente = $this->idUsuario($request);
        $datos = (array) $request->getParsedBody();
        $maximo = $this->container->get('config')->max_entradas;

        $errores = (new CompraValidator($maximo))->validate($datos);
        if ($errores !== []) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores], 422);
        }

        return $this->reenviar($response, $this->container->get(DataService::class)->post('entradas', [
            'id_tipo_entrada' => $datos['id_tipo_entrada'],
            'cantidad'        => $datos['cantidad'],
            'id_cliente'      => $idCliente,
        ]));
    }

    public function mias(Request $request, Response $response): Response {
        $idCliente = $this->idUsuario($request);

        return $this->reenviar($response,
            $this->container->get(DataService::class)->get('entradas/cliente/' . $idCliente));
    }

    public function cancelar(Request $request, Response $response, array $args): Response {
        $idCliente = $this->idUsuario($request);

        return $this->reenviar($response, $this->container->get(DataService::class)
            ->patch('entradas/' . (int) $args['id'] . '/cancelar', ['id_cliente' => $idCliente]));
    }

    public function validar(Request $request, Response $response): Response {
        $idValidador = $this->idUsuario($request);
        $datos = (array) $request->getParsedBody();

        $errores = (new ValidacionValidator())->validate($datos);
        if ($errores !== []) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores], 422);
        }

        return $this->reenviar($response, $this->container->get(DataService::class)->post('entradas/validar', [
            'codigo'       => $datos['codigo'],
            'id_evento'    => $datos['id_evento'],
            'id_validador' => $idValidador,
        ]));
    }

    private function idUsuario(Request $request): int {
        $token = (array) $request->getAttribute('token');

        return (int) ($token['sub'] ?? 0);
    }

    private function reenviar(Response $response, $upstream): Response {
        $response->getBody()->write((string) $upstream->getBody());

        return $response
            ->withHeader('Content-Type', 'application/json; charset=utf-8')
            ->withStatus($upstream->getStatusCode());
    }

    
    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}