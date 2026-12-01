<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class ValidacionValidator {

    public function validate(array $data): array {
        $errores = [];

        $codigo = $data['codigo'] ?? null;
        if (!is_string($codigo) || preg_match('/^[0-9a-fA-F]{32}$/', $codigo) !== 1) {
            $errores['codigo'] = 'El código debe tener 32 caracteres hexadecimales.';
        }

        if (v::intType()->positive()->validate($data['id_evento'] ?? null)->hasFailed()) {
            $errores['id_evento'] = 'Debe indicar un evento válido.';
        }

        return $errores;
    }
}