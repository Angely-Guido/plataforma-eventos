<?php

declare(strict_types=1);

namespace App\controllers;

use App\Services\DataService;
use Psr\Container\ContainerInterface;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use App\Validators\EventoValidator;

final class Evento {

    public function __construct(private ContainerInterface $container) {}

    public function listar(Request $request, Response $response): Response {
        [$idUsuario, $rol] = $this->usuario($request);
        $params = $request->getQueryParams();

        foreach (['desde', 'hasta'] as $campo) {
            if (!empty($params[$campo]) && !preg_match('/^\d{4}-\d{2}-\d{2}$/', (string) $params[$campo])) {
                return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.',
                    'errores' => [$campo => 'Debe tener el formato AAAA-MM-DD.']], 422);
            }
        }

        $query = array_intersect_key($params, array_flip(['pagina', 'limite', 'id_categoria', 'estado', 'desde', 'hasta']));
        if ($rol === 'Organizador') {
            $query['ver_organizador'] = $idUsuario;
        }

        return $this->reenviar($response, $this->container->get(DataService::class)->get('eventos', $query));
    }

    public function obtener(Request $request, Response $response, array $args): Response {
        [$idUsuario, $rol] = $this->usuario($request);

        $upstream = $this->container->get(DataService::class)->get('eventos/' . (int) $args['id']);
        if ($upstream->getStatusCode() !== 200) {
            return $this->reenviar($response, $upstream);
        }

        $evento = json_decode((string) $upstream->getBody(), true)['data'];
        $esDueno = $rol === 'Organizador' && $evento['id_organizador'] === $idUsuario;

        if ($evento['estado'] !== 'publicado' && !$esDueno) {
            return $this->json($response, ['ok' => false, 'error' => 'Evento no encontrado.'], 404);
        }

        return $this->json($response, ['ok' => true, 'data' => $evento], 200);
    }

    public function misEventos(Request $request, Response $response): Response {
        [$idUsuario, $rol] = $this->usuario($request);
        $tipo = $rol === 'Organizador' ? 'organizador' : 'ayudante';
        $query = array_intersect_key($request->getQueryParams(), array_flip(['pagina', 'limite']));

        return $this->reenviar($response,
            $this->container->get(DataService::class)->get('eventos/' . $tipo . '/' . $idUsuario, $query));
    }
    
    public function crear(Request $request, Response $response): Response {
        [$idUsuario] = $this->usuario($request);
        $datos = (array) $request->getParsedBody();

        $errores = (new EventoValidator())->validate($datos);
        if ($errores !== []) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores], 422);
        }

        $cuerpo = $this->campos($datos) + ['id_organizador' => $idUsuario];

        return $this->reenviar($response, $this->container->get(DataService::class)->post('eventos', $cuerpo));
    }

    public function actualizar(Request $request, Response $response, array $args): Response {
        [$idUsuario] = $this->usuario($request);
        $idEvento = (int) $args['id'];
        $datos = (array) $request->getParsedBody();

        $errores = (new EventoValidator())->validate($datos);
        if ($errores !== []) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.', 'errores' => $errores], 422);
        }

        $problema = $this->revisarDueno($idEvento, $idUsuario);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response,
            $this->container->get(DataService::class)->put('eventos/' . $idEvento, $this->campos($datos)));
    }
    
    public function publicar(Request $request, Response $response, array $args): Response {
        [$idUsuario] = $this->usuario($request);
        $idEvento = (int) $args['id'];

        $problema = $this->revisarDueno($idEvento, $idUsuario);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response,
            $this->container->get(DataService::class)->patch('eventos/' . $idEvento . '/publicar'));
    }

    public function cancelar(Request $request, Response $response, array $args): Response {
        [$idUsuario] = $this->usuario($request);
        $idEvento = (int) $args['id'];

        $problema = $this->revisarDueno($idEvento, $idUsuario);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response,
            $this->container->get(DataService::class)->patch('eventos/' . $idEvento . '/cancelar'));
    }

    public function eliminar(Request $request, Response $response, array $args): Response {
        [$idUsuario] = $this->usuario($request);
        $idEvento = (int) $args['id'];

        $problema = $this->revisarDueno($idEvento, $idUsuario);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        return $this->reenviar($response,
            $this->container->get(DataService::class)->delete('eventos/' . $idEvento));
    }

    public function subirBanner(Request $request, Response $response, array $args): Response {
        [$idUsuario] = $this->usuario($request);
        $idEvento = (int) $args['id'];

        $problema = $this->revisarDueno($idEvento, $idUsuario);
        if ($problema !== null) {
            return $this->json($response, ['ok' => false, 'error' => $problema[1]], $problema[0]);
        }

        $archivo = $request->getUploadedFiles()['banner'] ?? null;
        if ($archivo === null || $archivo->getError() !== UPLOAD_ERR_OK) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.',
                'errores' => ['banner' => 'Debe enviar una imagen de máximo 2 MB.']], 422);
        }
        if ($archivo->getSize() > 2 * 1024 * 1024) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.',
                'errores' => ['banner' => 'La imagen no puede pesar más de 2 MB.']], 422);
        }

        $tipos = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        $rutaTemporal = $archivo->getStream()->getMetadata('uri');
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($rutaTemporal);
        if (!isset($tipos[$mime])) {
            return $this->json($response, ['ok' => false, 'error' => 'Datos inválidos.',
                'errores' => ['banner' => 'Solo se aceptan imágenes JPG, PNG o WEBP.']], 422);
        }

        $carpeta = __DIR__ . '/../../public/banners';
        if (!is_dir($carpeta)) {
            mkdir($carpeta, 0755, true);
        }
        $nombre = bin2hex(random_bytes(16)) . '.' . $tipos[$mime];
        $archivo->moveTo($carpeta . '/' . $nombre);

        return $this->reenviar($response, $this->container->get(DataService::class)
            ->patch('eventos/' . $idEvento . '/banner', ['imagen_banner' => 'banners/' . $nombre]));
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
        return array_intersect_key($datos, array_flip(
            ['titulo', 'descripcion', 'fecha_inicio', 'fecha_fin', 'id_categoria', 'id_lugar']
        ));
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