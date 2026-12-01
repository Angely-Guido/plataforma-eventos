<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class LugarValidator {
    private function reglas(): array {
        return [
            'nombre' => [
                'regla'   => v::stringType()->notBlank()->length(v::between(2, 100)),
                'mensaje' => 'El nombre es obligatorio y debe tener entre 2 y 100 caracteres.',
            ],
            'direccion' => [
                'regla'   => v::stringType()->notBlank()->length(v::between(2, 255)),
                'mensaje' => 'La dirección es obligatoria y debe tener entre 2 y 255 caracteres.',
            ],
            'capacidad' => [
                'regla'   => v::intType()->between(1, 2147483647),
                'mensaje' => 'La capacidad debe ser un número entero mayor que cero.',
            ],
        ];
    }

    public function validate(array $data): array {
        $errores = [];

        foreach ($this->reglas() as $campo => $config) {
            $valor = $data[$campo] ?? null;
            if (is_string($valor)) {
                $valor = trim($valor);
            }
            if ($config['regla']->validate($valor)->hasFailed()) {
                $errores[$campo] = $config['mensaje'];
            }
        }

        return $errores;
    }
}