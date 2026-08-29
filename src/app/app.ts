import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { EstudiantesComponent } from './estudiantes/estudiantes';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, EstudiantesComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('gestion-academica');
}
