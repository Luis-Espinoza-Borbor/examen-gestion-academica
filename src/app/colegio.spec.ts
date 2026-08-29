import { TestBed } from '@angular/core/testing';
import { Colegio } from './colegio';

describe('Colegio', () => {
  let service: Colegio;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Colegio);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
