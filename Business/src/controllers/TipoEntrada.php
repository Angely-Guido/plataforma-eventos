<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use App\Validators\TipoEntradaValidator;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class TipoEntrada {
    
    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response, array $args): Response {
        [$idUsuario, $rol] = $this->usuario($request);
        $idEvento = (int) $args['id'];
        $data = $this->container->get(DataService::class);

        $upstream = $data->get('eventos/' . $idEvento);
        if ($upstream->getStatusCode() !== 200) {
            return $this->reenviar($response, $upstream);
        }

        $evento = json_decode((string) $upstream->getBody(), true)['data'];
        $esDueno = $rol === 'Organizador' && $evento['id_organizador'] === $idUsuario;
        if ($evento['estado'] !== 'publicado' && !$esDueno) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }

        return $this->reenviar($response, $data->get('eventos/' . $idEvento . '/tipos-entrada'));
    }

    public function crear(Request $request, Response $response, array $args): Response {
        [$idUsuario] = $this->usuario($request);
        $idEvento = (int) $args['id'];
        $datos = (array) $request->getParsedBody();

        $errores = (new TipoEntradaValidator())->validate($datos);
        if ($errores !== []) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores], 422);
        }

        $problema = $this->revisarDueno($idEvento, $idUsuario);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response, $this->container->get(DataService::class)
            ->post('eventos/' . $idEvento . '/tipos-entrada', $this->campos($datos)));
    }

    public function actualizar(Request $request, Response $response, array $args): Response {
        [$idUsuario] = $this->usuario($request);
        $idTipo = (int) $args['id'];
        $datos = (array) $request->getParsedBody();

        $errores = (new TipoEntradaValidator())->validate($datos);
        if ($errores !== []) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores], 422);
        }

        $problema = $this->revisarDuenoDelTipo($idTipo, $idUsuario);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response, $this->container->get(DataService::class)
            ->put('tipos-entrada/' . $idTipo, $this->campos($datos)));
    }

    public function eliminar(Request $request, Response $response, array $args): Response {
        [$idUsuario] = $this->usuario($request);
        $idTipo = (int) $args['id'];

        $problema = $this->revisarDuenoDelTipo($idTipo, $idUsuario);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response, $this->container->get(DataService::class)
            ->delete('tipos-entrada/' . $idTipo));
    }

    private function revisarDuenoDelTipo(int $idTipo, int $idUsuario): ?array {
        $upstream = $this->container->get(DataService::class)->get('tipos-entrada/' . $idTipo);
        if ($upstream->getStatusCode() !== 200) {
            return [404, 'Tipo de entrada no encontrado.'];
        }

        $tipo = json_decode((string) $upstream->getBody(), true)['data'];

        return $this->revisarDueno($tipo['id_evento'], $idUsuario);
    }

    private function revisarDueno(int $idEvento, int $idUsuario): ?array {
        $upstream = $this->container->get(DataService::class)->get('eventos/' . $idEvento);
        if ($upstream->getStatusCode() !== 200) {
            return [404, 'Evento no encontrado.'];
        }

        $evento = json_decode((string) $upstream->getBody(), true)['data'];
        if ($evento['id_organizador'] !== $idUsuario) {
            return [403, 'Solo el organizador del evento puede modificarlo.'];
        }

        return null;
    }

    private function campos(array $datos): array {
        return array_intersect_key($datos, array_flip(['nombre', 'precio', 'cupo']));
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