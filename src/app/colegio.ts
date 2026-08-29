import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Curso, Paralelo, Estudiante } from './colegio.model';

@Injectable({
  providedIn: 'root'
})
export class ColegioService {
  private apiUrl = 'http://colegiosite.runasp.net/api';

  constructor(private http: HttpClient) {}

  getCursos(): Observable<Curso[]> {
    return this.http.get<Curso[]>(`${this.apiUrl}/Cursos`);
  }

  getParalelos(idCurso: number): Observable<Paralelo[]> {
    return this.http.get<Paralelo[]>(`${this.apiUrl}/Paralelos?idCurso=${idCurso}`);
  }

  getEstudiantes(): Observable<Estudiante[]> {
    return this.http.get<Estudiante[]>(`${this.apiUrl}/Estudiantes`);
  }

  crearEstudiante(estudiante: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/Estudiantes`, estudiante);
  }

  actualizarEstudiante(id: number, notas: any): Observable<any> {
    // El Swagger del PUT solo acepta nota1, nota2 y nota3
    return this.http.put(`${this.apiUrl}/Estudiantes/${id}`, notas);
  }

  eliminarEstudiante(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/Estudiantes/${id}`);
  }
}