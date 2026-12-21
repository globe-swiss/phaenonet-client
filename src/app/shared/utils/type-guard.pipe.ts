import { Pipe, PipeTransform } from '@angular/core';

export type TypeGuard<A, B extends A> = (a: A) => a is B;

@Pipe({
  name: 'guardType',
  standalone: true
})
export class TypeGuardPipe implements PipeTransform {
  transform<A, B extends A>(value: A | null, typeGuard: TypeGuard<A, B>): B | undefined {
    if (value != null) {
      return typeGuard(value) ? value : undefined;
    }
    return undefined;
  }
}
