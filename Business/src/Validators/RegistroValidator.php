<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class RegistroValidator {
    private function reglas(): array {
        return [
            'nombre' => [
                'regla'   => v::stringType()->notBlank()->length(v::between(2, 75)),
                'mensaje' => 'El nombre es obligatorio y debe tener entre 2 y 75 caracteres.',
            ],
            'apellidos' => [
                'regla'   => v::stringType()->notBlank()->length(v::between(2, 75)),
                'mensaje' => 'Los apellidos son obligatorios y deben tener entre 2 y 75 caracteres.',
            ],
            'correo' => [
                'regla'   => v::stringType()->email()->length(v::between(5, 254)),
                'mensaje' => 'El correo no es válido.',
            ],
            'contrasena' => [
                'regla'   => v::stringType()
                    ->length(v::between(8, 64))
                    ->regex('/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).+$/'),
                'mensaje' => 'La contraseña debe tener entre 8 y 64 caracteres, con mayúscula, minúscula y número.',
            ],
        ];
    }

    public function validate(array $data): array {
        $errores = [];

        foreach ($this->reglas() as $campo => $config) {
            $valor = $data[$campo] ?? null;
            if ($config['regla']->validate($valor)->hasFailed()) {
                $errores[$campo] = $config['mensaje'];
            }
        }

        return $errores;
    }
}