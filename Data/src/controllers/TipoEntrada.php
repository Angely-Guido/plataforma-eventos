<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Entrada;
use App\Models\Evento as EventoModel;
use App\Models\Lugar;
use App\Models\TipoEntrada as TipoModel;
use Illuminate\Database\QueryException;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class TipoEntrada {
    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');
        $idEvento = (int) $args['id'];

        if (!EventoModel::query()->where('id_evento', $idEvento)->exists()) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }

        $tipos = $this->consultaBase()
            ->where('tipo_entrada.id_evento', $idEvento)
            ->orderBy('tipo_entrada.precio')
            ->get()
            ->map(fn ($tipo) => $this->formatear($tipo))
            ->all();

        return $this->json($response, ['ok' => true, 'data' => $tipos], 200);
    }

    public function obtener(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $tipo = $this->consultaBase()->where('tipo_entrada.id_tipo_entrada', (int) $args['id'])->first();
        if ($tipo === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Tipo de entrada no encontrado.'], 404);
        }

        return $this->json($response, ['ok' => true, 'data' => $this->formatear($tipo)], 200);
    }

    public function crear(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');
        $idEvento = (int) $args['id'];
        $datos = (array) $request->getParsedBody();

        $evento = EventoModel::find($idEvento);
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }
        $problema = $this->revisarEvento($evento);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema], 409);
        }

        $cupo = (int) ($datos['cupo'] ?? 0);
        $problema = $this->revisarCapacidad($evento, $cupo, 0);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema], 409);
        }

        $tipo = new TipoModel([
            'id_evento' => $idEvento,
            'nombre'    => trim((string) ($datos['nombre'] ?? '')),
            'precio'    => (float) ($datos['precio'] ?? 0),
            'cupo'      => $cupo,
        ]);

        return $this->guardar($response, $tipo, 201);
    }

    public function actualizar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $tipo = TipoModel::find((int) $args['id']);
        if ($tipo === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Tipo de entrada no encontrado.'], 404);
        }
        $evento = EventoModel::find($tipo->id_evento);
        $problema = $this->revisarEvento($evento);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema], 409);
        }

        $cupo = (int) ($datos['cupo'] ?? 0);
        $vendidas = $this->vendidas($tipo->id_tipo_entrada);
        if ($cupo < $vendidas) {
            return $this->json($response, ['ok' => false,
                'error' => "El cupo no puede ser menor que las entradas vendidas ($vendidas)."], 409);
        }

        $problema = $this->revisarCapacidad($evento, $cupo, $tipo->id_tipo_entrada);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema], 409);
        }

        $tipo->fill([
            'nombre' => trim((string) ($datos['nombre'] ?? '')),
            'precio' => (float) ($datos['precio'] ?? 0),
            'cupo'   => $cupo,
        ]);

        return $this->guardar($response, $tipo, 200);
    }

    public function eliminar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $tipo = TipoModel::find((int) $args['id']);
        if ($tipo === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Tipo de entrada no encontrado.'], 404);
        }
        if (Entrada::query()->where('id_tipo_entrada', $tipo->id_tipo_entrada)->exists()) {
            return $this->json($response, ['ok' => false,
                'error' => 'No se puede borrar: el tipo de entrada tiene entradas.'], 409);
        }

        $tipo->delete();

        return $this->json($response, ['ok' => true, 'data' => null], 200);
    }

    private function revisarEvento(EventoModel $evento): ?string {
        if ($evento->estado === 'cancelado') {
            return 'El evento está cancelado.';
        }
        if (strtotime((string) $evento->fecha_fin) < time()) {
            return 'El evento ya finalizó.';
        }

        return null;
    }

    private function revisarCapacidad(EventoModel $evento, int $cupo, int $idExcluido): ?string {
        $capacidad = (int) Lugar::query()->where('id_lugar', $evento->id_lugar)->value('capacidad');
        $usados = (int) TipoModel::query()
            ->where('id_evento', $evento->id_evento)
            ->where('id_tipo_entrada', '!=', $idExcluido)
            ->sum('cupo');

        if ($usados + $cupo > $capacidad) {
            return "Los cupos ($usados + $cupo) superan la capacidad del lugar ($capacidad).";
        }

        return null;
    }

    private function vendidas(int $idTipo): int {
        return Entrada::query()
            ->where('id_tipo_entrada', $idTipo)
            ->where('estado', 'confirmada')
            ->count();
    }

    private function guardar(Response $response, TipoModel $tipo, int $status): Response {
        try {
            $tipo->save();
        } catch (QueryException $e) {
            $codigo = (int) ($e->errorInfo[1] ?? 0);
            if ($codigo === 1062) {
                return $this->json($response, ['ok' => false,
                    'error' => 'Ya existe un tipo de entrada con ese nombre en este evento.'], 409);
            }
            if ($codigo === 3819) {
                return $this->json($response, ['ok' => false,
                    'error' => 'El precio y el cupo no pueden ser negativos.'], 422);
            }
            throw $e;
        }

        $guardado = $this->consultaBase()->where('tipo_entrada.id_tipo_entrada', $tipo->id_tipo_entrada)->first();

        return $this->json($response, ['ok' => true, 'data' => $this->formatear($guardado)], $status);
    }

    private function consultaBase() {
        $vendidas = Entrada::query()
            ->selectRaw('COUNT(*)')
            ->whereColumn('entrada.id_tipo_entrada', 'tipo_entrada.id_tipo_entrada')
            ->where('entrada.estado', 'confirmada');

        return TipoModel::query()
            ->select(['tipo_entrada.id_tipo_entrada', 'tipo_entrada.id_evento',
                'tipo_entrada.nombre', 'tipo_entrada.precio', 'tipo_entrada.cupo'])
            ->selectSub($vendidas, 'vendidas');
    }

    private function formatear(TipoModel $tipo): array {
        $datos = $tipo->toArray();
        $datos['vendidas'] = (int) $datos['vendidas'];
        $datos['disponibles'] = $datos['cupo'] - $datos['vendidas'];

        return $datos;
    }

    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}