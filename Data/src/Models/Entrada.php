<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Entrada extends Model {
    protected $table = 'entrada';
    protected $primaryKey = 'id_entrada';
    public $timestamps = false;

    protected $fillable = ['codigo', 'id_tipo_entrada', 'id_cliente', 'precio_pagado'];

    protected $casts = [
        'id_entrada'      => 'integer',
        'id_tipo_entrada' => 'integer',
        'id_cliente'      => 'integer',
        'id_validador'    => 'integer',
        'precio_pagado'   => 'decimal:2',
    ];

    public function tipoEntrada()
    {
        return $this->belongsTo(TipoEntrada::class, 'id_tipo_entrada');
    }

    public function cliente()
    {
        return $this->belongsTo(Usuario::class, 'id_cliente');
    }

    public function validador()
    {
        return $this->belongsTo(Usuario::class, 'id_validador');
    }
}