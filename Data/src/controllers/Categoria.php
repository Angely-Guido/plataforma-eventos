<?php

declare(strict_types=1);

namespace App\controllers;

use App\Models\Categoria as CategoriaModel;
use Illuminate\Database\QueryException;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

final class Categoria
{
    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response): Response {
        $this->container->get('eloquent');
        $params = $request->getQueryParams();
        $pagina = max(1, (int) ($params['pagina'] ?? 1));
        $limite = min(100, max(1, (int) ($params['limite'] ?? 10)));

        $total = CategoriaModel::query()->count();
        $items = CategoriaModel::query()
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

        return $this->guardar($response, new CategoriaModel($this->campos($request)), 201);
    }

    public function actualizar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $categoria = CategoriaModel::find((int) $args['id']);
        if ($categoria === null) {
            return $this->noEncontrada($response);
        }

        $categoria->fill($this->campos($request));

        return $this->guardar($response, $categoria, 200);
    }

    public function eliminar(Request $request, Response $response, array $args): Response {
        $this->container->get('eloquent');

        $categoria = CategoriaModel::find((int) $args['id']);
        if ($categoria === null) {
            return $this->noEncontrada($response);
        }
        if ($categoria->eventos()->exists()) {
            return $this->json($response, ['ok' => false, 'error' => 'No se puede eliminar: la categoría tiene eventos.'], 409);
        }

        $categoria->delete();

        return $this->json($response, ['ok' => true, 'data' => null], 200);
    }

    private function campos(Request $request): array {
        $datos = (array) $request->getParsedBody();
        $descripcion = trim((string) ($datos['descripcion'] ?? ''));

        return [
            'nombre'      => trim((string) ($datos['nombre'] ?? '')),
            'descripcion' => $descripcion === '' ? null : $descripcion,
        ];
    }

    private function guardar(Response $response, CategoriaModel $categoria, int $status): Response {
        try {
            $categoria->save();
        } catch (QueryException $e) {
            if ((int) ($e->errorInfo[1] ?? 0) === 1062) {
                return $this->json($response, ['ok' => false, 'error' => 'Ya existe una categoría con ese nombre.'], 409);
            }
            throw $e;
        }

        return $this->json($response, ['ok' => true, 'data' => $categoria->toArray()], $status);
    }

    private function noEncontrada(Response $response): Response {
        return $this->json($response, ['ok' => false, 'error' => 'Categoría no encontrada.'], 404);
    }

    private function json(Response $response, array $payload, int $status): Response {
        $response->getBody()->write(json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR));

        return $response->withHeader('Content-Type', 'application/json; charset=utf-8')->withStatus($status);
    }
}