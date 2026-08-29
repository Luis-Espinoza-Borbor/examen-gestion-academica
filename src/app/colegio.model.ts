export interface Curso {
  idCurso: number;
  nombreCurso: string;
}

export interface Paralelo {
  idParalelo: number;
  nombreParalelo: string;
  idCurso: number;
}

export interface Estudiante {
  idEstudiante: number;
  nombre: string;
  nombreCurso: string;
  nombreParalelo: string;
  nota1: number;
  nota2: number;
  nota3: number;
  promedio: number;
  estado: string;
}