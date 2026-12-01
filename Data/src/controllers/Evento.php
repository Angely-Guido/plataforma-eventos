<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Evento as EventoModel;
use App\Models\Lugar;
use App\Models\TipoEntrada;
use App\Models\Entrada;
use App\Models\EventoAyudante;
use Illuminate\Database\QueryException;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Evento {
    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response): Response {
        $this->container->get('eloquent');
        $params = $request->getQueryParams();
        $verOrganizador = (int) ($params['ver_organizador'] ?? 0);

        $query = $this->consultaBase();

        $query->where(function ($q) use ($verOrganizador) {
            $q->where('evento.estado', 'publicado');
            if ($verOrganizador > 0) {
                $q->orWhere('evento.id_organizador', $verOrganizador);
            }
        });

        if (!empty($params['id_categoria'])) {
            $query->where('evento.id_categoria', (int) $params['id_categoria']);
        }
        if (!empty($params['estado'])) {
            $query->where('evento.estado', (string) $params['estado']);
        }
        if (!empty($params['desde'])) {
            $query->where('evento.fecha_inicio', '>=', $params['desde'] . ' 00:00:00');
        }
        if (!empty($params['hasta'])) {
            $query->where('evento.fecha_inicio', '<=', $params['hasta'] . ' 23:59:59');
        }

        return $this->json($response, ['ok' => true, 'data' => $this->paginar($query, $params)], 200);
    }

    public function obtener(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $evento = $this->consultaBase()->where('evento.id_evento', (int) $args['id'])->first();
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }

        return $this->json($response, ['ok' => true, 'data' => $evento->toArray()], 200);
    }

    public function delOrganizador(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $query = $this->consultaBase()->where('evento.id_organizador', (int) $args['id']);

        return $this->json($response, ['ok' => true, 'data' => $this->paginar($query, $request->getQueryParams())], 200);
    }

    public function delAyudante(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $query = $this->consultaBase()
            ->join('evento_ayudante', 'evento_ayudante.id_evento', '=', 'evento.id_evento')
            ->where('evento_ayudante.id_ayudante', (int) $args['id']);

        return $this->json($response, ['ok' => true, 'data' => $this->paginar($query, $request->getQueryParams())], 200);
    }

    public function crear(Request $request, Response $response): Response {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();

        $evento = new EventoModel($this->campos($datos));
        $evento->id_organizador = (int) ($datos['id_organizador'] ?? 0);
        $evento->estado = 'borrador';

        return $this->guardar($response, $evento, 201);
    }

    public function actualizar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $evento = EventoModel::find((int) $args['id']);
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }
        if ($evento->estado === 'cancelado') {
            return $this->json($response, ['ok' => false, 'error' => 'No se puede editar un evento cancelado.'], 409);
        }
        if (strtotime((string) $evento->fecha_fin) < time()) {
            return $this->json($response, ['ok' => false, 'error' => 'No se puede editar un evento finalizado.'], 409);
        }

        $evento->fill($this->campos((array) $request->getParsedBody()));

        $capacidad = Lugar::query()->where('id_lugar', $evento->id_lugar)->value('capacidad');
        $cupos = (int) TipoEntrada::query()->where('id_evento', $evento->id_evento)->sum('cupo');
        if ($capacidad !== null && $cupos > $capacidad) {
            return $this->json($response, ['ok' => false,
                'error' => "La suma de cupos ($cupos) supera la capacidad del lugar ($capacidad)."], 409);
        }

        return $this->guardar($response, $evento, 200);
    }
    
    public function publicar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $evento = EventoModel::find((int) $args['id']);
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }
        if ($evento->estado !== 'borrador') {
            return $this->json($response, ['ok' => false, 'error' => 'Solo se puede publicar un evento en borrador.'], 409);
        }
        if (strtotime((string) $evento->fecha_fin) < time()) {
            return $this->json($response, ['ok' => false, 'error' => 'No se puede publicar un evento finalizado.'], 409);
        }

        $evento->estado = 'publicado';
        $evento->save();

        $datos = $this->consultaBase()->where('evento.id_evento', $evento->id_evento)->first();

        return $this->json($response, ['ok' => true, 'data' => $datos->toArray()], 200);
    }

    public function cancelar(Request $request, Response $response, array $args): Response {
        $eloquent = $this->container->get('eloquent');

        $evento = EventoModel::find((int) $args['id']);
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }
        if ($evento->estado === 'cancelado') {
            return $this->json($response, ['ok' => false, 'error' => 'El evento ya está cancelado.'], 409);
        }
        if (strtotime((string) $evento->fecha_fin) < time()) {
            return $this->json($response, ['ok' => false, 'error' => 'No se puede cancelar un evento finalizado.'], 409);
        }

        $canceladas = 0;
        $eloquent->connection()->transaction(function () use ($evento, &$canceladas) {
            $evento->estado = 'cancelado';
            $evento->save();

            $canceladas = Entrada::query()
                ->whereIn('id_tipo_entrada',
                    TipoEntrada::query()->where('id_evento', $evento->id_evento)->select('id_tipo_entrada'))
                ->where('estado', 'confirmada')
                ->update(['estado' => 'cancelada']);
        });

        $datos = $this->consultaBase()->where('evento.id_evento', $evento->id_evento)->first()->toArray();
        $datos['entradas_canceladas'] = $canceladas;

        return $this->json($response, ['ok' => true, 'data' => $datos], 200);
    }

    public function eliminar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $evento = EventoModel::find((int) $args['id']);
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }
        if ($evento->estado !== 'borrador') {
            return $this->json($response, ['ok' => false,
                'error' => 'Solo se puede borrar un evento en borrador. Los publicados se cancelan.'], 409);
        }

        $tieneTipos = TipoEntrada::query()->where('id_evento', $evento->id_evento)->exists();
        $tieneAyudantes = EventoAyudante::query()->where('id_evento', $evento->id_evento)->exists();
        if ($tieneTipos || $tieneAyudantes) {
            return $this->json($response, ['ok' => false,
                'error' => 'No se puede borrar: el evento tiene tipos de entrada o ayudantes.'], 409);
        }

        $evento->delete();

        return $this->json($response, ['ok' => true, 'data' => null], 200);
    }

    
    public function guardarBanner(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $evento = EventoModel::find((int) $args['id']);
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }

        $datos = (array) $request->getParsedBody();
        $evento->imagen_banner = (string) ($datos['imagen_banner'] ?? '');
        $evento->save();

        $guardado = $this->consultaBase()->where('evento.id_evento', $evento->id_evento)->first();

        return $this->json($response, ['ok' => true, 'data' => $guardado->toArray()], 200);
    }

    private function consultaBase() {
        return EventoModel::query()
            ->select([
                'evento.id_evento', 'evento.titulo', 'evento.descripcion',
                'evento.fecha_inicio', 'evento.fecha_fin', 'evento.estado',
                'evento.id_categoria', 'categoria.nombre as categoria',
                'evento.id_lugar', 'lugar.nombre as lugar', 'lugar.capacidad',
                'evento.id_organizador', 'evento.imagen_banner',
            ])
            ->selectRaw('evento.fecha_fin < NOW() AS finalizado')
            ->join('categoria', 'categoria.id_categoria', '=', 'evento.id_categoria')
            ->join('lugar', 'lugar.id_lugar', '=', 'evento.id_lugar');
    }

    private function paginar($query, array $params): array {
        $pagina = max(1, (int) ($params['pagina'] ?? 1));
        $limite = min(100, max(1, (int) ($params['limite'] ?? 10)));

        $total = (clone $query)->count();
        $items = $query
            ->orderBy('evento.fecha_inicio')
            ->offset(($pagina - 1) * $limite)
            ->limit($limite)
            ->get()
            ->toArray();

        return ['items' => $items, 'total' => $total, 'pagina' => $pagina, 'limite' => $limite];
    }

    private function campos(array $datos): array {
        $descripcion = trim((string) ($datos['descripcion'] ?? ''));

        return [
            'titulo'       => trim((string) ($datos['titulo'] ?? '')),
            'descripcion'  => $descripcion === '' ? null : $descripcion,
            'fecha_inicio' => (string) ($datos['fecha_inicio'] ?? ''),
            'fecha_fin'    => (string) ($datos['fecha_fin'] ?? ''),
            'id_categoria' => (int) ($datos['id_categoria'] ?? 0),
            'id_lugar'     => (int) ($datos['id_lugar'] ?? 0),
        ];
    }

    private function guardar(Response $response, EventoModel $evento, int $status): Response {
        try {
            $evento->save();
        } catch (QueryException $e) {
            $codigo = (int) ($e->errorInfo[1] ?? 0);
            if ($codigo === 1452) {
                return $this->json($response, ['ok' => false, 'error' => 'La categoría o el lugar no existen.'], 422);
            }
            if ($codigo === 3819) {
                return $this->json($response, ['ok' => false, 'error' => 'La fecha de fin debe ser posterior a la de inicio.'], 422);
            }
            throw $e;
        }

        $guardado = $this->consultaBase()->where('evento.id_evento', $evento->id_evento)->first();

        return $this->json($response, ['ok' => true, 'data' => $guardado->toArray()], $status);
    }

    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}