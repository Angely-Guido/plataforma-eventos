<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EventoAyudante extends Model {
    protected $table = 'evento_ayudante';
    protected $primaryKey = null;
    public $incrementing = false;
    public $timestamps = false;

    protected $fillable = ['id_evento', 'id_ayudante'];

    protected $casts = [
        'id_evento'   => 'integer',
        'id_ayudante' => 'integer',
    ];
}