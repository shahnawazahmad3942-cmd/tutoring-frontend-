// Validator mirroring Bean Validation @NotBlank (whitespace-only counts as empty).
import { AbstractControl, ValidationErrors } from '@angular/forms';

export function notBlank(control: AbstractControl): ValidationErrors | null {
  const v = control.value;
  return typeof v === 'string' && v.trim().length === 0 ? { required: true } : null;
}
