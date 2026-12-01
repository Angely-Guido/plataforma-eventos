<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class CategoriaValidator {
    private function reglas(): array {
        return [
            'nombre' => [
                'regla'   => v::stringType()->notBlank()->length(v::between(2, 50)),
                'mensaje' => 'El nombre es obligatorio y debe tener entre 2 y 50 caracteres.',
            ],
            'descripcion' => [
                'regla'   => v::stringType()->length(v::between(0, 255)),
                'mensaje' => 'La descripción no puede pasar de 255 caracteres.',
            ],
        ];
    }

    public function validate(array $data): array {
        $data['descripcion'] ??= '';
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