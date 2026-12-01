<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Entrada as EntradaModel;
use App\Models\Evento as EventoModel;
use App\Models\TipoEntrada;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Entrada {
    
    public function __construct(private ContainerInterface $container) {}

    public function comprar(Request $request, Response $response): Response {
        $eloquent = $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();
        $idTipo = (int) ($datos['id_tipo_entrada'] ?? 0);
        $cantidad = (int) ($datos['cantidad'] ?? 0);
        $idCliente = (int) ($datos['id_cliente'] ?? 0);

        $resultado = $eloquent->connection()->transaction(function () use ($idTipo, $cantidad, $idCliente) {
            $tipo = TipoEntrada::query()->where('id_tipo_entrada', $idTipo)->lockForUpdate()->first();
            if ($tipo === null) {
                return [404, ['ok' => false, 'error' => 'Tipo de entrada no encontrado.']];
            }

            $evento = EventoModel::find($tipo->id_evento);
            if ($evento->estado !== 'publicado' || strtotime((string) $evento->fecha_fin) < time()) {
                return [409, ['ok' => false, 'error' => 'El evento no está disponible para la venta.']];
            }

            $vendidas = EntradaModel::query()
                ->where('id_tipo_entrada', $idTipo)
                ->where('estado', 'confirmada')
                ->count();
            $disponibles = $tipo->cupo - $vendidas;
            if ($cantidad > $disponibles) {
                return [409, ['ok' => false, 'error' => "No hay suficientes entradas. Disponibles: $disponibles."]];
            }

            $creadas = [];
            for ($i = 0; $i < $cantidad; $i++) {
                $creadas[] = EntradaModel::create([
                    'codigo'          => bin2hex(random_bytes(16)),
                    'id_tipo_entrada' => $idTipo,
                    'id_cliente'      => $idCliente,
                    'precio_pagado'   => $tipo->precio,
                ])->id_entrada;
            }

            return [201, ['ok' => true, 'data' => $creadas]];
        });

        if ($resultado[0] !== 201) {
            return $this->json($response, $resultado[1], $resultado[0]);
        }

        $entradas = $this->consultaBase()->whereIn('entrada.id_entrada', $resultado[1]['data'])->get()->toArray();

        return $this->json($response, ['ok' => true, 'data' => $entradas], 201);
    }

    public function delCliente(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $entradas = $this->consultaBase()
            ->where('entrada.id_cliente', (int) $args['id'])
            ->orderBy('evento.fecha_inicio')
            ->get()
            ->toArray();

        return $this->json($response, ['ok' => true, 'data' => $entradas], 200);
    }

    public function cancelar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();
        $idCliente = (int) ($datos['id_cliente'] ?? 0);

        $entrada = EntradaModel::find((int) $args['id']);
        if ($entrada === null || $entrada->id_cliente !== $idCliente) {
            return $this->json($response, ['ok' => false, 'error' => 'Entrada no encontrada.'], 404);
        }
        if ($entrada->estado !== 'confirmada') {
            return $this->json($response, ['ok' => false, 'error' => 'La entrada ya está cancelada.'], 409);
        }

        $idEvento = TipoEntrada::query()->where('id_tipo_entrada', $entrada->id_tipo_entrada)->value('id_evento');
        $evento = EventoModel::find($idEvento);
        $dias = (int) ($_ENV['DIAS_CANCELACION'] ?? 3);
        if (strtotime((string) $evento->fecha_inicio) - time() < $dias * 86400) {
            return $this->json($response, ['ok' => false,
                'error' => "Solo se puede cancelar hasta $dias días antes del evento."], 409);
        }

        $entrada->estado = 'cancelada';
        $entrada->save();

        $actualizada = $this->consultaBase()->where('entrada.id_entrada', $entrada->id_entrada)->first();

        return $this->json($response, ['ok' => true, 'data' => $actualizada->toArray()], 200);
    }

    public function validar(Request $request, Response $response): Response {
        $eloquent = $this->container->get('eloquent');
        $datos = (array) $request->getParsedBody();
        $codigo = strtolower((string) ($datos['codigo'] ?? ''));
        $idEvento = (int) ($datos['id_evento'] ?? 0);
        $idValidador = (int) ($datos['id_validador'] ?? 0);

        $evento = EventoModel::find($idEvento);
        if ($evento === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }

        // RN-11 solo el organizador dueño o un ayudante asignado
        $esDueno = (int) $evento->id_organizador === $idValidador;
        $esAyudante = $eloquent->connection()->table('evento_ayudante')
            ->where('id_evento', $idEvento)
            ->where('id_ayudante', $idValidador)
            ->exists();
        if (!$esDueno && !$esAyudante) {
            return $this->json($response, ['ok' => false,
                'error' => 'No tiene permiso para validar entradas de este evento.'], 403);
        }

        if ($evento->estado !== 'publicado' || strtotime((string) $evento->fecha_fin) < time()) {
            return $this->json($response, ['ok' => false, 'error' => 'El evento no está activo.'], 409);
        }

        $entrada = $this->consultaBase()->where('entrada.codigo', $codigo)->first();
        if ($entrada === null) {
            return $this->json($response, ['ok' => false, 'error' => 'Código no válido: la entrada no existe.'], 404);
        }
        if ((int) $entrada->id_evento !== $idEvento) {
            return $this->json($response, ['ok' => false,
                'error' => 'La entrada es de otro evento: ' . $entrada->evento . '.'], 409);
        }
        if ($entrada->estado === 'cancelada') {
            return $this->json($response, ['ok' => false, 'error' => 'La entrada está cancelada.'], 409);
        }

        // RN-12 y RN-13 un solo UPDATE condicionado; si dos escaneos llegan juntos, solo uno cambia la fila
        $filas = EntradaModel::query()
            ->where('id_entrada', $entrada->id_entrada)
            ->where('estado', 'confirmada')
            ->whereNull('fecha_checkin')
            ->update([
                'fecha_checkin' => $eloquent->connection()->raw('NOW()'),
                'id_validador'  => $idValidador,
            ]);

        if ($filas === 0) {
            $usada = EntradaModel::query()->where('id_entrada', $entrada->id_entrada)->value('fecha_checkin');

            return $this->json($response, ['ok' => false, 'error' => "La entrada ya fue usada ($usada)."], 409);
        }

        $validada = $this->consultaBase()->where('entrada.id_entrada', $entrada->id_entrada)->first();

        return $this->json($response, ['ok' => true, 'data' => $validada->toArray()], 200);
    }

    private function consultaBase() {
        return EntradaModel::query()
            ->select([
                'entrada.id_entrada', 'entrada.codigo', 'entrada.estado', 'entrada.precio_pagado',
                'entrada.fecha_emision', 'entrada.fecha_checkin', 'entrada.id_cliente',
                'entrada.id_tipo_entrada', 'tipo_entrada.nombre as tipo',
                'evento.id_evento', 'evento.titulo as evento', 'evento.fecha_inicio', 'evento.fecha_fin',
                'lugar.nombre as lugar',
            ])
            ->join('tipo_entrada', 'tipo_entrada.id_tipo_entrada', '=', 'entrada.id_tipo_entrada')
            ->join('evento', 'evento.id_evento', '=', 'tipo_entrada.id_evento')
            ->join('lugar', 'lugar.id_lugar', '=', 'evento.id_lugar');
    }

    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}