import { Component } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';

@Component({
  imports: [MatButtonModule, RouterLink],
  selector: 'app-error404-component',
  styleUrl: './error404-component.css',
  templateUrl: './error404-component.html',
})
export class Error404Component {}