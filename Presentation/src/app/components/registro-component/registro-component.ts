import { Component, inject, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { FrmRegistro } from '../forms/frm-registro/frm-registro';

@Component({
  imports: [],
  selector: 'app-registro-component',
  styleUrl: './registro-component.css',
  templateUrl: './registro-component.html',
})
export class RegistroComponent implements OnInit {
  private readonly dialogo = inject(MatDialog);

  ngOnInit(): void {
    this.dialogo.open(FrmRegistro, {
      width: '100%',
      maxWidth: '400px',
      disableClose: true,
    });
  }
}