<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Entrada as EntradaModel;
use App\Models\Evento as EventoModel;
use App\Models\TipoEntrada as TipoEntradaModel;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Reporte {
    public function __construct(private ContainerInterface $container) {}

    public function dashboard(Request $request, Response $response): Response {
        $this->container->get('eloquent');

        $eventos = $this->delOrganizador(EventoModel::query(), $request);
        $totalEventos = (clone $eventos)->count();
        $eventosActivos = (clone $eventos)
            ->where('evento.estado', 'publicado')
            ->whereRaw('evento.fecha_fin >= NOW()')
            ->count();

        $vendidas = $this->entradasConfirmadas($request);
        $entradasVendidas = (clone $vendidas)->count();
        $ingresos = (float) (clone $vendidas)->sum('entrada.precio_pagado');

        $iniciadas = $this->entradasConfirmadas($request)
            ->where('evento.estado', 'publicado')
            ->whereRaw('evento.fecha_inicio <= NOW()');
        $esperados = (clone $iniciadas)->count();
        $asistentes = (clone $iniciadas)->whereNotNull('entrada.fecha_checkin')->count();

        return $this->json($response, ['ok' => true, 'data' => [
            'total_eventos'     => $totalEventos,
            'eventos_activos'   => $eventosActivos,
            'entradas_vendidas' => $entradasVendidas,
            'ingresos'          => $ingresos,
            'asistentes'        => $asistentes,
            'tasa_asistencia'   => $this->porcentaje($asistentes, $esperados),
        ]], 200);
    }

    public function entradasPorPeriodo(Request $request, Response $response): Response {
        $this->container->get('eloquent');
        $params = $request->getQueryParams();

        $query = $this->entradasConfirmadas($request);
        if (!empty($params['desde'])) {
            $query->where('entrada.fecha_emision', '>=', $params['desde'] . ' 00:00:00');
        }
        if (!empty($params['hasta'])) {
            $query->where('entrada.fecha_emision', '<=', $params['hasta'] . ' 23:59:59');
        }

        $filas = $query
            ->selectRaw('DATE(entrada.fecha_emision) AS fecha, COUNT(*) AS entradas, SUM(entrada.precio_pagado) AS ingresos')
            ->groupByRaw('DATE(entrada.fecha_emision)')
            ->orderBy('fecha')
            ->toBase()
            ->get()
            ->map(fn ($fila) => [
                'fecha'    => $fila->fecha,
                'entradas' => (int) $fila->entradas,
                'ingresos' => (float) $fila->ingresos,
            ]);

        return $this->json($response, ['ok' => true, 'data' => $filas->all()], 200);
    }

    public function ingresosPorEvento(Request $request, Response $response): Response {
        $this->container->get('eloquent');

        $filas = $this->eventosConEntradas($request)
            ->where('evento.estado', '<>', 'borrador')
            ->selectRaw('evento.id_evento, evento.titulo, evento.estado,
                COUNT(entrada.id_entrada) AS entradas, COALESCE(SUM(entrada.precio_pagado), 0) AS ingresos')
            ->groupBy('evento.id_evento', 'evento.titulo', 'evento.estado')
            ->orderByDesc('ingresos')
            ->toBase()
            ->get()
            ->map(fn ($fila) => [
                'id_evento' => (int) $fila->id_evento,
                'titulo'    => $fila->titulo,
                'estado'    => $fila->estado,
                'entradas'  => (int) $fila->entradas,
                'ingresos'  => (float) $fila->ingresos,
            ]);

        return $this->json($response, ['ok' => true, 'data' => $filas->all()], 200);
    }

    public function ventasPorTipo(Request $request, Response $response): Response {
        $this->container->get('eloquent');

        $query = TipoEntradaModel::query()
            ->join('evento', 'evento.id_evento', '=', 'tipo_entrada.id_evento')
            ->leftJoin('entrada', function ($join) {
                $join->on('entrada.id_tipo_entrada', '=', 'tipo_entrada.id_tipo_entrada')
                    ->where('entrada.estado', 'confirmada');
            })
            ->where('evento.estado', '<>', 'borrador');

        $filas = $this->delOrganizador($query, $request)
            ->selectRaw('evento.id_evento, evento.titulo, tipo_entrada.id_tipo_entrada, tipo_entrada.nombre,
                tipo_entrada.cupo, COUNT(entrada.id_entrada) AS vendidas,
                COALESCE(SUM(entrada.precio_pagado), 0) AS ingresos')
            ->groupBy('evento.id_evento', 'evento.titulo', 'tipo_entrada.id_tipo_entrada',
                'tipo_entrada.nombre', 'tipo_entrada.cupo')
            ->orderBy('evento.id_evento')
            ->orderBy('tipo_entrada.id_tipo_entrada')
            ->toBase()
            ->get()
            ->map(fn ($fila) => [
                'id_evento'       => (int) $fila->id_evento,
                'titulo'          => $fila->titulo,
                'id_tipo_entrada' => (int) $fila->id_tipo_entrada,
                'tipo'            => $fila->nombre,
                'cupo'            => (int) $fila->cupo,
                'vendidas'        => (int) $fila->vendidas,
                'ingresos'        => (float) $fila->ingresos,
            ]);

        return $this->json($response, ['ok' => true, 'data' => $filas->all()], 200);
    }

    public function asistencia(Request $request, Response $response): Response {
        $this->container->get('eloquent');

        $filas = $this->eventosConEntradas($request)
            ->where('evento.estado', 'publicado')
            ->whereRaw('evento.fecha_inicio <= NOW()')
            ->selectRaw('evento.id_evento, evento.titulo, evento.fecha_inicio,
                COUNT(entrada.id_entrada) AS vendidas, COUNT(entrada.fecha_checkin) AS asistentes')
            ->groupBy('evento.id_evento', 'evento.titulo', 'evento.fecha_inicio')
            ->orderBy('evento.fecha_inicio')
            ->toBase()
            ->get()
            ->map(fn ($fila) => [
                'id_evento'    => (int) $fila->id_evento,
                'titulo'       => $fila->titulo,
                'fecha_inicio' => $fila->fecha_inicio,
                'vendidas'     => (int) $fila->vendidas,
                'asistentes'   => (int) $fila->asistentes,
                'tasa'         => $this->porcentaje((int) $fila->asistentes, (int) $fila->vendidas),
            ]);

        return $this->json($response, ['ok' => true, 'data' => $filas->all()], 200);
    }

    private function entradasConfirmadas(Request $request) {
        $query = EntradaModel::query()
            ->join('tipo_entrada', 'tipo_entrada.id_tipo_entrada', '=', 'entrada.id_tipo_entrada')
            ->join('evento', 'evento.id_evento', '=', 'tipo_entrada.id_evento')
            ->where('entrada.estado', 'confirmada');

        return $this->delOrganizador($query, $request);
    }

    private function eventosConEntradas(Request $request) {
        $query = EventoModel::query()
            ->leftJoin('tipo_entrada', 'tipo_entrada.id_evento', '=', 'evento.id_evento')
            ->leftJoin('entrada', function ($join) {
                $join->on('entrada.id_tipo_entrada', '=', 'tipo_entrada.id_tipo_entrada')
                    ->where('entrada.estado', 'confirmada');
            });

        return $this->delOrganizador($query, $request);
    }

    private function delOrganizador($query, Request $request) {
        $idOrganizador = (int) ($request->getQueryParams()['id_organizador'] ?? 0);
        if ($idOrganizador > 0) {
            $query->where('evento.id_organizador', $idOrganizador);
        }

        return $query;
    }

    private function porcentaje(int $parte, int $total): float {
        return $total === 0 ? 0.0 : round($parte * 100 / $total, 1);
    }

    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}