<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class CompraValidator {
    public function __construct(private int $maximo) {}

    public function validate(array $data): array {
        $errores = [];

        if (v::intType()->positive()->validate($data['id_tipo_entrada'] ?? null)->hasFailed()) {
            $errores['id_tipo_entrada'] = 'Debe seleccionar un tipo de entrada válido.';
        }

        $cantidad = $data['cantidad'] ?? null;
        if (!is_int($cantidad) || $cantidad < 1 || $cantidad > $this->maximo) {
            $errores['cantidad'] = "La cantidad debe ser un número entero entre 1 y {$this->maximo}.";
        }

        return $errores;
    }
}