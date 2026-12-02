<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class TipoEntradaValidator {
    
    public function validate(array $data): array {
        $errores = [];

        $nombre = $data['nombre'] ?? null;
        if (v::stringType()->notBlank()->length(v::between(2, 50))->validate($nombre)->hasFailed()) {
            $errores['nombre'] = 'El nombre es obligatorio y debe tener entre 2 y 50 caracteres.';
        }

        $precio = $data['precio'] ?? null;
        if (!(is_int($precio) || is_float($precio)) || $precio < 0) {
            $errores['precio'] = 'El precio debe ser un número mayor o igual a 0.';
        }

        $cupo = $data['cupo'] ?? null;
        if (!is_int($cupo) || $cupo < 0) {
            $errores['cupo'] = 'El cupo debe ser un número entero mayor o igual a 0.';
        }

        return $errores;
    }
}