<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class EventoValidator {

    private function reglas(): array {
        return [
            'titulo' => [
                'regla'   => v::stringType()->notBlank()->length(v::between(3, 150)),
                'mensaje' => 'El título es obligatorio y debe tener entre 3 y 150 caracteres.',
            ],
            'descripcion' => [
                'regla'   => v::stringType()->length(v::between(0, 2000)),
                'mensaje' => 'La descripción no puede pasar de 2000 caracteres.',
            ],
            'fecha_inicio' => [
                'regla'   => v::dateTime('Y-m-d H:i:s'),
                'mensaje' => 'La fecha de inicio debe tener el formato AAAA-MM-DD HH:MM:SS.',
            ],
            'fecha_fin' => [
                'regla'   => v::dateTime('Y-m-d H:i:s'),
                'mensaje' => 'La fecha de fin debe tener el formato AAAA-MM-DD HH:MM:SS.',
            ],
            'id_categoria' => [
                'regla'   => v::intType()->positive(),
                'mensaje' => 'Debe seleccionar una categoría válida.',
            ],
            'id_lugar' => [
                'regla'   => v::intType()->positive(),
                'mensaje' => 'Debe seleccionar un lugar válido.',
            ],
        ];
    }

    public function validate(array $data): array {
        $errores = [];

        foreach ($this->reglas() as $campo => $config) {
            $valor = $data[$campo] ?? null;
            if ($campo === 'descripcion' && ($valor === null || $valor === '')) {
                continue;
            }
            if ($config['regla']->validate($valor)->hasFailed()) {
                $errores[$campo] = $config['mensaje'];
            }
        }

        if (!isset($errores['fecha_inicio']) && !isset($errores['fecha_fin'])
            && strtotime($data['fecha_fin']) <= strtotime($data['fecha_inicio'])) {
            $errores['fecha_fin'] = 'La fecha de fin debe ser posterior a la de inicio.';
        }

        return $errores;
    }
}