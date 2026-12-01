<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Evento {
    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response): Response {
        [$idUsuario, $rol] = $this->usuario($request);
        $params = $request->getQueryParams();

        foreach (['desde', 'hasta'] as $campo) {
            if (!empty($params[$campo]) && !preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $params[$campo])) {
                return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.',
                    'errores' => [$campo => 'Debe tener el formato AAAA-MM-DD.']], 422);
            }
        }

        $query = array_intersect_key($params, array_flip(['pagina', 'limite', 'id_categoria', 'estado', 'desde', 'hasta']));
        if ($rol === 'Organizador') {
            $query['ver_organizador'] = $idUsuario;
        }

        return $this->reenviar($response, $this->container->get(DataService::class)->get('eventos', $query));
    }

    public function obtener(Request $request, Response $response, array $args): Response {
        [$idUsuario, $rol] = $this->usuario($request);

        $upstream = $this->container->get(DataService::class)->get('eventos/' . (int) $args['id']);
        if ($upstream->getStatusCode() !== 200) {
            return $this->reenviar($response, $upstream);
        }

        $evento = json_decode((string) $upstream->getBody(), true)['data'];
        $esDueno = $rol === 'Organizador' && $evento['id_organizador'] === $idUsuario;

        if ($evento['estado'] !== 'publicado' && !$esDueno) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }

        return $this->json($response, ['ok' => true, 'data' => $evento], 200);
    }

    public function misEventos(Request $request, Response $response): Response {
        [$idUsuario, $rol] = $this->usuario($request);
        $tipo = $rol === 'Organizador' ? 'organizador' : 'ayudante';
        $query = array_intersect_key($request->getQueryParams(), array_flip(['pagina', 'limite']));

        return $this->reenviar($response,
            $this->container->get(DataService::class)->get('eventos/' . $tipo . '/' . $idUsuario, $query));
    }

    private function usuario(Request $request): array {
        $token = (array) $request->getAttribute('token');

        return [(int) ($token['sub'] ?? 0), (string) ($token['rol'] ?? '')];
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