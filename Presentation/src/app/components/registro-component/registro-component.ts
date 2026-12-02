import { Component } from '@angular/core';
import { FrmRegistro } from '../forms/frm-registro/frm-registro';

@Component({
  imports: [FrmRegistro],
  selector: 'app-registro-component',
  styleUrl: './registro-component.css',
  templateUrl: './registro-component.html',
})
export class RegistroComponent {}