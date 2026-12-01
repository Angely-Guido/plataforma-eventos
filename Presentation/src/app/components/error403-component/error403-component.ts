import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  imports: [MatButtonModule, RouterLink],
  selector: 'app-error403-component',
  styleUrl: './error403-component.css',
  templateUrl: './error403-component.html',
})
export class Error403Component {}