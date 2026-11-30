<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Usuario extends Model
{
    protected $table = 'usuario';
    protected $primaryKey = 'id_usuario';
    public $timestamps = false;

    protected $fillable = ['nombre', 'apellidos', 'correo', 'hash_contrasena', 'activo', 'refresh_token'];

    protected $hidden = ['hash_contrasena', 'refresh_token'];

    protected $casts = [
        'id_usuario' => 'integer',
        'id_rol'     => 'integer',
        'activo'     => 'boolean',
    ];

    public function rol()
    {
        return $this->belongsTo(Rol::class, 'id_rol');
    }
}