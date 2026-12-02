<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Lugar as LugarModel;
use App\Models\TipoEntrada as TipoEntradaModel;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Lugar
{
    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response): Response {
        $this->container->get('eloquent');
        $params = $request->getQueryParams();
        $pagina = max(1, (int) ($params['pagina'] ?? 1));
        $limite = min(100, max(1, (int) ($params['limite'] ?? 10)));

        $total = LugarModel::query()->count();
        $items = LugarModel::query()
            ->orderBy('nombre')
            ->offset(($pagina - 1) * $limite)
            ->limit($limite)
            ->get()
            ->toArray();

        return $this->json($response, ['ok' => true, 'data' => [
            'items'  => $items,
            'total'  => $total,
            'pagina' => $pagina,
            'limite' => $limite,
        ]], 200);
    }

    public function crear(Request $request, Response $response): Response {
        $this->container->get('eloquent');

        $lugar = new LugarModel($this->campos($request));
        $lugar->save();

        return $this->json($response, ['ok' => true, 'data' => $lugar->toArray()], 201);
    }

    public function actualizar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $lugar = LugarModel::find((int) $args['id']);
        if ($lugar === null) {
            return $this->noEncontrado($response);
        }

        $campos = $this->campos($request);
        $asignados = $this->cuposAsignados($lugar->id_lugar);
        if ($campos['capacidad'] < $asignados) {
            return $this->json($response, ['ok' => false,
                'error' => "La capacidad no puede ser menor que los cupos ya asignados en un evento activo ($asignados)."], 409);
        }

        $lugar->fill($campos);
        $lugar->save();

        return $this->json($response, ['ok' => true, 'data' => $lugar->toArray()], 200);
    }

    public function eliminar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $lugar = LugarModel::find((int) $args['id']);
        if ($lugar === null) {
            return $this->noEncontrado($response);
        }
        if ($lugar->eventos()->exists()) {
            return $this->json($response, ['ok' => false, 'error' => 'No se puede eliminar: el lugar tiene eventos.'], 409);
        }

        $lugar->delete();

        return $this->json($response, ['ok' => true, 'data' => null], 200);
    }

    private function cuposAsignados(int $idLugar): int {
        return (int) (TipoEntradaModel::query()
            ->join('evento', 'evento.id_evento', '=', 'tipo_entrada.id_evento')
            ->where('evento.id_lugar', $idLugar)
            ->where('evento.estado', '!=', 'cancelado')
            ->whereRaw('evento.fecha_fin >= NOW()')
            ->groupBy('tipo_entrada.id_evento')
            ->selectRaw('SUM(tipo_entrada.cupo) AS total')
            ->get()
            ->max('total') ?? 0);
    }

    private function campos(Request $request): array {
        $datos = (array) $request->getParsedBody();

        return [
            'nombre'    => trim((string) ($datos['nombre'] ?? '')),
            'direccion' => trim((string) ($datos['direccion'] ?? '')),
            'capacidad' => (int) ($datos['capacidad'] ?? 0),
        ];
    }

    private function noEncontrado(Response $response): Response {
        return $this->json($response, ['ok' => false, 'error' => 'Lugar no encontrado.'], 404);
    }

    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}