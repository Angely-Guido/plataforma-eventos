<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Categoria extends Model {
    protected $table = 'categoria';
    protected $primaryKey = 'id_categoria';
    public $timestamps = false;

    protected $fillable = ['nombre', 'descripcion'];

    protected $casts = ['id_categoria' => 'integer'];

    public function eventos()
    {
        return $this->hasMany(Evento::class, 'id_categoria');
    }
}