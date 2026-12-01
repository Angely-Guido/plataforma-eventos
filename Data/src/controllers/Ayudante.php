<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Evento as EventoModel;
use App\Models\EventoAyudante;
use App\Models\Usuario as UsuarioModel;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Ayudante {
    public function __construct(private ContainerInterface $container) {}

    public function disponibles(Request $request, Response $response): Response {
        $this->container->get('eloquent');

        $ayudantes = $this->consultaAyudantes()->where('activo', true)->get()->toArray();

        return $this->json($response, ['ok' => true, 'data' => $ayudantes], 200);
    }

    public function listar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $evento = EventoModel::find((int) $args['id']);
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }

        $asignados = EventoAyudante::query()->where('id_evento', $evento->id_evento)->select('id_ayudante');
        $ayudantes = $this->consultaAyudantes()->whereIn('id_usuario', $asignados)->get()->toArray();

        return $this->json($response, ['ok' => true, 'data' => $ayudantes], 200);
    }

    public function asignar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $evento = EventoModel::find((int) $args['id']);
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }

        $idAyudante = (int) ($datos['id_ayudante'] ?? 0);
        $ayudante = $this->consultaAyudantes()->where('activo', true)->where('id_usuario', $idAyudante)->first();
        if ($ayudante === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Solo se pueden asignar usuarios Ayudante activos.'], 422);
        }

        $yaAsignado = EventoAyudante::query()
            ->where('id_evento', $evento->id_evento)
            ->where('id_ayudante', $idAyudante)
            ->exists();
        if ($yaAsignado) {
            return $this->json($response, ['ok' => false, 'error' => 'El ayudante ya está asignado a este evento.'], 409);
        }

        EventoAyudante::create(['id_evento' => $evento->id_evento, 'id_ayudante' => $idAyudante]);

        return $this->json($response, ['ok' => true, 'data' => $ayudante->toArray()], 201);
    }

    public function quitar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $borrados = EventoAyudante::query()
            ->where('id_evento', (int) $args['id'])
            ->where('id_ayudante', (int) $args['idAyudante'])
            ->delete();
        if ($borrados === 0) {
            return $this->json($response, ['ok' => false, 'error' => 'El ayudante no está asignado a este evento.'], 404);
        }

        return $this->json($response, ['ok' => true, 'data' => null], 200);
    }

    private function consultaAyudantes() {
        return UsuarioModel::query()
            ->select(['id_usuario', 'nombre', 'apellidos', 'correo', 'activo'])
            ->whereHas('rol', fn($rol) => $rol->where('nombre', 'Ayudante'))
            ->orderBy('nombre');
    }

    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}