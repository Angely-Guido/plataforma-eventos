<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use App\Validators\PeriodoValidator;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Reporte {

    public function __construct(private ContainerInterface $container) {}

    public function dashboard(Request $request, Response $response): Response {
        return $this->consultar($request, $response, 'dashboard');
    }

    public function entradasPorPeriodo(Request $request, Response $response): Response {
        $params = $request->getQueryParams();

        $errores = (new PeriodoValidator())->validate($params);
        if ($errores !== []) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores], 422);
        }

        $periodo = array_intersect_key($params, array_flip(['desde', 'hasta']));

        return $this->consultar($request, $response, 'reportes/entradas-por-periodo', $periodo);
    }

    public function ingresosPorEvento(Request $request, Response $response): Response {
        return $this->consultar($request, $response, 'reportes/ingresos-por-evento');
    }

    public function ventasPorTipo(Request $request, Response $response): Response {
        return $this->consultar($request, $response, 'reportes/ventas-por-tipo');
    }

    public function asistencia(Request $request, Response $response): Response {
        return $this->consultar($request, $response, 'reportes/asistencia');
    }

    private function consultar(Request $request, Response $response, string $ruta, array $query = []): Response {
        $token = (array) $request->getAttribute('token');
        if (($token['rol'] ?? '') === 'Organizador') {
            $query['id_organizador'] = (int) ($token['sub'] ?? 0);
        }

        $upstream = $this->container->get(DataService::class)->get($ruta, $query);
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