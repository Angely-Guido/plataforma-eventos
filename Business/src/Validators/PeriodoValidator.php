<?php

declare(strict_types=1);

namespace App\Validators;

final class PeriodoValidator {

    public function validate(array $data): array {
        $errores = [];

        foreach (['desde', 'hasta'] as $campo) {
            if (!empty($data[$campo]) && !$this->esFecha($data[$campo])) {
                $errores[$campo] = 'Debe ser una fecha con formato AAAA-MM-DD.';
            }
        }

        if ($errores === [] && !empty($data['desde']) && !empty($data['hasta'])
            && $data['desde'] > $data['hasta']) {
            $errores['hasta'] = 'No puede ser anterior a la fecha inicial.';
        }

        return $errores;
    }

    private function esFecha(mixed $valor): bool {
        if (!is_string($valor)) {
            return false;
        }
        $fecha = \DateTimeImmutable::createFromFormat('!Y-m-d', $valor);

        return $fecha !== false && $fecha->format('Y-m-d') === $valor;
    }
}