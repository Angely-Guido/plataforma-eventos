import { Component } from '@angular/core';
import { FrmLogin } from '../forms/frm-login/frm-login';

@Component({
  imports: [FrmLogin],
  selector: 'app-login-component',
  styleUrl: './login-component.css',
  templateUrl: './login-component.html',
})
export class LoginComponent {}