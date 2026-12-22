import { BreakpointObserver } from '@angular/cdk/layout';
import { CdkScrollable } from '@angular/cdk/scrolling';
import { AsyncPipe } from '@angular/common';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FieldValue } from '@angular/fire/firestore';
import { FormsModule } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatDatepicker, MatDatepickerInput, MatDatepickerToggle } from '@angular/material/datepicker';
import {
  MAT_DIALOG_DATA,
  MatDialogActions,
  MatDialogClose,
  MatDialogContent,
  MatDialogRef,
  MatDialogTitle
} from '@angular/material/dialog';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
import { Observation } from '@shared/models/observation.model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { PhenophaseObservation } from '../shared/individual.model';

@Component({
  selector: 'app-phenohase-dialog',
  styleUrls: ['./phenophase-dialog.component.scss'],
  templateUrl: 'phenophase-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatButton,
    MatIcon,
    MatDialogTitle,
    TranslatePipe,
    CdkScrollable,
    MatDialogContent,
    MatFormField,
    MatLabel,
    MatInput,
    MatDatepickerInput,
    FormsModule,
    MatDatepickerToggle,
    MatSuffix,
    MatDatepicker,
    MatSelect,
    MatOption,
    MatDialogActions,
    MatDialogClose,
    AsyncPipe
  ]
})
export class PhenophaseDialogComponent {
  dialogRef = inject<MatDialogRef<PhenophaseDialogComponent>>(MatDialogRef);
  data = inject<PhenophaseObservation>(MAT_DIALOG_DATA);
  private breakpointObserver = inject(BreakpointObserver);

  get observationComment(): string | FieldValue | null {
    return this.data.observation?.comment || null;
  }

  set observationComment(value: string | FieldValue | null) {
    if (this.data.observation) {
      this.data.observation.comment = value as string | FieldValue;
    }
  }

  setObservationDate(date: Date): void {
    if (!this.data.observation) {
      this.data.observation = {} as Observation;
    }
    this.data.observation.date = date;
  }
  showTouchCalendar$!: Observable<boolean>;

  originalDate!: Observation['date'];
  originalComment!: Observation['comment'];

  constructor() {
    const original = this.data.observation;
    if (original) {
      this.originalDate = original.date;
      this.originalComment = original.comment;
    }
    this.showTouchCalendar$ = this.breakpointObserver
      .observe('(max-height: 700px)')
      .pipe(map(result => result.matches));
  }

  close(): void {
    if (this.data.observation) {
      this.data.observation.date = this.originalDate;
      this.data.observation.comment = this.originalComment;
    }
    this.dialogRef.close(this.data);
  }

  deleteAndClose(): void {
    if (this.data.observation) {
      this.data.observation.date = null as unknown as Date;
      this.data.observation.comment = null as unknown as string | FieldValue;
    }
    this.dialogRef.close();
  }
}
