import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';

export function equalValidation(a: string, b: string, errorKey: string): ValidatorFn {
  return ((control: AbstractControl): ValidationErrors | null => {
    const formGroup = control as FormGroup;
    if (formGroup.get(a)!.value === formGroup.get(b)!.value) {
      return null;
    } else {
      const obj: { [k: string]: boolean } = {};
      obj[errorKey] = true;
      return obj;
    }
  }) as ValidatorFn;
}
