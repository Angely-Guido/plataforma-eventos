<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Ayudante {
    public function __construct(private ContainerInterface $container) {}

    public function disponibles(Request $request, Response $response): Response {
        return $this->reenviar($response, $this->container->get(DataService::class)->get('ayudantes'));
    }

    public function listar(Request $request, Response $response, array $args): Response {
        $idEvento = (int) $args['id'];

        $problema = $this->revisarDueno($idEvento, $this->idUsuario($request));
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response,
            $this->container->get(DataService::class)->get('eventos/' . $idEvento . '/ayudantes'));
    }

    public function asignar(Request $request, Response $response, array $args): Response {
        $idEvento = (int) $args['id'];
        $datos = (array) $request->getParsedBody();

        $idAyudante = filter_var($datos['id_ayudante'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
        if ($idAyudante === false) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.',
                'errores' => ['id_ayudante' => 'Debe indicar el ayudante.']], 422);
        }

        $problema = $this->revisarDueno($idEvento, $this->idUsuario($request));
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response, $this->container->get(DataService::class)
            ->post('eventos/' . $idEvento . '/ayudantes', ['id_ayudante' => $idAyudante]));
    }

    public function quitar(Request $request, Response $response, array $args): Response {
        $idEvento = (int) $args['id'];

        $problema = $this->revisarDueno($idEvento, $this->idUsuario($request));
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response, $this->container->get(DataService::class)
            ->delete('eventos/' . $idEvento . '/ayudantes/' . (int) $args['idAyudante']));
    }

    private function revisarDueno(int $idEvento, int $idUsuario): ?array {
        $upstream = $this->container->get(DataService::class)->get('eventos/' . $idEvento);
        if ($upstream->getStatusCode() !== 200) {
            return [404, 'Evento no encontrado.'];
        }

        $evento = json_decode((string) $upstream->getBody(), true)['data'];
        if ($evento['id_organizador'] !== $idUsuario) {
            return [403, 'Solo el organizador del evento puede gestionar sus ayudantes.'];
        }

        return null;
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