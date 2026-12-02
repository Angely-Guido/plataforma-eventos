<?php

declare(strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class ContrasenaValidator {
    private const MENSAJE = 'La contraseña debe tener entre 8 y 64 caracteres, con mayúscula, minúscula y número.';

    private function regla() {
        return v::stringType()
            ->length(v::between(8, 64))
            ->regex('/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).+$/');
    }

    public function validarCambio(array $data): array {
        $errores = [];
        $actual = $data['actual'] ?? null;
        $nueva = $data['nueva'] ?? null;
        $confirmacion = $data['confirmacion'] ?? null;

        if (v::stringType()->notBlank()->validate($actual)->hasFailed()) {
            $errores['actual'] = 'La contraseña actual es obligatoria.';
        }
        if ($this->regla()->validate($nueva)->hasFailed()) {
            $errores['nueva'] = self::MENSAJE;
        } elseif ($nueva === $actual) {
            $errores['nueva'] = 'La nueva contraseña debe ser distinta de la actual.';
        }
        if (!is_string($confirmacion) || $confirmacion !== $nueva) {
            $errores['confirmacion'] = 'La confirmación no coincide con la nueva contraseña.';
        }

        return $errores;
    }

    public function validarRestablecer(array $data): array {
        return $this->regla()->validate($data['nueva'] ?? null)->hasFailed() ? ['nueva' => self::MENSAJE] : [];
    }
}