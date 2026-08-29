import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Curso, Paralelo, Estudiante } from '../colegio.model';
import { ColegioService } from '../colegio';


@Component({
  selector: 'app-estudiantes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './estudiantes.html'
})
export class EstudiantesComponent implements OnInit {
  estudiantes: Estudiante[] = [];
  estudiantesFiltrados: Estudiante[] = [];
  cursos: Curso[] = [];
  paralelos: Paralelo[] = [];
  paralelosFormulario: Paralelo[] = [];
  
  estudianteForm: FormGroup;
  editandoId: number | null = null;
  cargando: boolean = false;

  paginaActual: number = 1;
  itemsPorPagina: number = 5;
  filtroNombreCurso: string = '';
  filtroNombreParalelo: string = '';

  constructor(private colegioService: ColegioService, private fb: FormBuilder) {
    this.estudianteForm = this.fb.group({
      nombre: ['', Validators.required],
      idCurso: ['', Validators.required],
      idParalelo: ['', Validators.required],
      nota1: [0, [Validators.required, Validators.min(0), Validators.max(10)]],
      nota2: [0, [Validators.required, Validators.min(0), Validators.max(10)]],
      nota3: [0, [Validators.required, Validators.min(0), Validators.max(10)]]
    });
  }

  ngOnInit(): void {
    this.cargarCursos();
    this.cargarEstudiantes();

    // Carga dinámica de paralelos en el formulario al cambiar el curso
    this.estudianteForm.get('idCurso')?.valueChanges.subscribe((idCurso: any) => {
      if (idCurso) {
        this.colegioService.getParalelos(Number(idCurso)).subscribe((data: any) => {
          this.paralelosFormulario = data;
          this.estudianteForm.get('idParalelo')?.setValue('');
        });
      } else {
        this.paralelosFormulario = [];
      }
    });
  }

  cargarCursos(): void {
    this.colegioService.getCursos().subscribe((data: any) => this.cursos = data);
  }

  cargarEstudiantes(): void {
    this.cargando = true; // Muestra el mensaje de carga en el HTML
    this.colegioService.getEstudiantes().subscribe((data: any) => {
      this.estudiantes = data;
      this.aplicarFiltros();
      this.cargando = false; // Oculta el mensaje al terminar
    });
  }

  onCursoFiltroChange(idCursoStr: any): void {
    const idCurso = Number(idCursoStr);
    if (idCurso) {
      const cursoSel = this.cursos.find(c => c.idCurso === idCurso);
      this.filtroNombreCurso = cursoSel ? cursoSel.nombreCurso : '';
      this.colegioService.getParalelos(idCurso).subscribe((data: any) => this.paralelos = data);
    } else {
      this.filtroNombreCurso = '';
      this.paralelos = [];
    }
    this.filtroNombreParalelo = '';
    this.aplicarFiltros();
  }

  onParaleloFiltroChange(idParaleloStr: any): void {
    const idParalelo = Number(idParaleloStr);
    if (idParalelo) {
      const paraleloSel = this.paralelos.find(p => p.idParalelo === idParalelo);
      this.filtroNombreParalelo = paraleloSel ? paraleloSel.nombreParalelo : '';
    } else {
      this.filtroNombreParalelo = '';
    }
    this.aplicarFiltros();
  }

  aplicarFiltros(): void {
    this.estudiantesFiltrados = this.estudiantes.filter(est => {
      const cumpleCurso = this.filtroNombreCurso ? est.nombreCurso === this.filtroNombreCurso : true;
      const cumpleParalelo = this.filtroNombreParalelo ? est.nombreParalelo === this.filtroNombreParalelo : true;
      return cumpleCurso && cumpleParalelo;
    });
    this.paginaActual = 1;
  }

  guardarEstudiante(): void {
    if (this.estudianteForm.invalid) return;

    if (this.editandoId) {
      // El PUT solo requiere las 3 notas según tu Swagger
      const payloadPut = {
        nota1: this.estudianteForm.get('nota1')?.value,
        nota2: this.estudianteForm.get('nota2')?.value,
        nota3: this.estudianteForm.get('nota3')?.value
      };
      
      this.colegioService.actualizarEstudiante(this.editandoId, payloadPut).subscribe(() => {
        window.location.reload(); // Forzar recarga de página (F5)
      });
    } else {
      // El POST requiere todos los datos
      const payloadPost = {
        nombre: this.estudianteForm.get('nombre')?.value,
        idCurso: Number(this.estudianteForm.get('idCurso')?.value),
        idParalelo: Number(this.estudianteForm.get('idParalelo')?.value),
        nota1: this.estudianteForm.get('nota1')?.value,
        nota2: this.estudianteForm.get('nota2')?.value,
        nota3: this.estudianteForm.get('nota3')?.value
      };

      this.colegioService.crearEstudiante(payloadPost).subscribe(() => {
        window.location.reload(); // Forzar recarga de página (F5)
      });
    }
  }

  editarEstudiante(est: Estudiante): void {
    this.editandoId = est.idEstudiante;
    
    // Deshabilitar los campos que no se pueden modificar por el método PUT
    this.estudianteForm.get('nombre')?.disable();
    this.estudianteForm.get('idCurso')?.disable();
    this.estudianteForm.get('idParalelo')?.disable();

    this.estudianteForm.patchValue({
      nombre: est.nombre,
      nota1: est.nota1,
      nota2: est.nota2,
      nota3: est.nota3
    });
  }

  eliminarEstudiante(id: number): void {
    if (confirm('¿Está seguro de eliminar este estudiante?')) {
      this.colegioService.eliminarEstudiante(id).subscribe(() => {
        window.location.reload(); // Forzar recarga de página (F5)
      });
    }
  }

  resetForm(): void {
    this.estudianteForm.reset({ nota1: 0, nota2: 0, nota3: 0 });
    this.estudianteForm.enable(); // Volver a habilitar todos los campos para crear uno nuevo
    this.editandoId = null;
    this.paralelosFormulario = [];
  }

  get estudiantesPaginados(): Estudiante[] {
    const inicio = (this.paginaActual - 1) * this.itemsPorPagina;
    return this.estudiantesFiltrados.slice(inicio, inicio + this.itemsPorPagina);
  }

  cambiarPagina(delta: number): void {
    this.paginaActual += delta;
  }
}