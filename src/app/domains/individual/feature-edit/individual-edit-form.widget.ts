import { AsyncPipe } from '@angular/common';
import { Component, Input, OnDestroy, OnInit, Signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Storage, ref, uploadBytes } from '@angular/fire/storage';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatSelect } from '@angular/material/select';
import { Router } from '@angular/router';
import { AlertService } from '@core/services/alert.service';
import { TranslatePipe } from '@ngx-translate/core';
import { Individual } from '@shared/models/individual.model';
import {
  Description,
  Distance,
  Exposition,
  Forest,
  Habitat,
  Irrigation,
  Shade,
  Species
} from '@shared/models/masterdata.model';
import { IndividualService } from '@shared/services/individual.service';
import { MasterdataService } from '@shared/services/masterdata.service';
import { UserService } from '@shared/services/user.service';
import { BehaviorSubject, Observable, ReplaySubject, Subscription, combineLatest } from 'rxjs';
import { first, map } from 'rxjs/operators';
import { GeoposService } from '../shared/geopos.service';

@Component({
  selector: 'app-individual-edit-form',
  templateUrl: './individual-edit-form.widget.html',
  styleUrls: ['./individual-edit-form.widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    MatFormField,
    MatInput,
    MatLabel,
    MatSelect,
    MatOption,
    MatIcon,
    MatSuffix,
    MatButton,
    AsyncPipe,
    TranslatePipe
  ]
})
export class IndividualEditViewComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private afStorage = inject(Storage);
  private masterdataService = inject(MasterdataService);
  private individualService = inject(IndividualService);
  private geoposService = inject(GeoposService);
  private alertService = inject(AlertService);
  private userService = inject(UserService);

  @Input() individual$!: ReplaySubject<Individual>;
  @Input() createNewIndividual!: boolean;
  subscriptions = new Subscription();

  fileToUpload: File | null = null;
  processing$ = new BehaviorSubject(false);

  selectableSpecies$!: Observable<Species[]>;

  selectableDescriptions$!: Observable<Description[]>;
  selectableExpositions$!: Observable<Exposition[]>;
  selectableShades$!: Observable<Shade[]>;
  selectableHabitats$!: Observable<Habitat[]>;
  selectableForests$!: Observable<Forest[]>;
  selectableDistances$!: Observable<Distance[]>;
  selectableIrrigations$!: Observable<Irrigation[]>;

  geopos: Signal<google.maps.LatLngLiteral | undefined>;
  altitude: Signal<number | undefined>;

  createForm = new FormGroup({
    altitude: new FormControl<number>(0),
    species: new FormControl<string>(''),
    name: new FormControl<string>(''),
    description: new FormControl<string>(''),
    exposition: new FormControl<string>(''),
    gradient: new FormControl<number>(0, [Validators.min(0), Validators.max(100)]),
    shade: new FormControl<string>(''),
    habitat: new FormControl<string>(''),
    forest: new FormControl<string>(''),
    less100: new FormControl<string>(''),
    watering: new FormControl<string>('')
  });

  constructor() {
    this.geopos = toSignal(this.geoposService.geopos$);
    this.altitude = toSignal(this.geoposService.altitude$);
  }

  ngOnInit(): void {
    this.selectableSpecies$ = this.masterdataService
      .getObservableSpecies(this.userService.roles$)
      .pipe(map(species => this.masterdataService.sortTranslatedMasterData(species)));
    this.selectableDescriptions$ = this.masterdataService.getDescriptions();
    this.selectableExpositions$ = this.masterdataService.getExpositions();
    this.selectableShades$ = this.masterdataService.getShades();
    this.selectableHabitats$ = this.masterdataService.getHabitats();
    this.selectableForests$ = this.masterdataService.getForests();
    this.selectableDistances$ = this.masterdataService.getDistances();
    this.selectableIrrigations$ = this.masterdataService.getIrrigations();

    combineLatest([this.individual$, this.userService.getSource()])
      .pipe(first())
      .subscribe(([individual, source]) => {
        if (this.createNewIndividual) {
          individual.gradient = 0;
          individual.type = 'individual';
          individual.source = source;
        }
        this.createForm.reset(individual);
      });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  onSubmit(): void {
    this.processing$.next(true);
    this.individual$.pipe(first()).subscribe(detail => {
      // merge the detail with the new values from the form
      const individual = { ...detail, ...this.createForm.value };
      individual.geopos = this.geoposService.getGeoPos();
      individual.altitude = this.geoposService.getAltitude();

      this.individualService.upsert('IndividualEditFormWidget.save', individual as Individual).subscribe(result => {
        if (this.fileToUpload) {
          this.uploadImage(result);
        } else {
          void this.router.navigate(['individuals', this.toIndividualId(result)]);
        }
      });
    });
  }

  onFileSelected(event: Event): void {
    const target = event.target as HTMLInputElement;
    const files = target.files!;
    this.fileToUpload = files.item(0);
  }

  private uploadImage(individual: Individual) {
    const path = this.individualService.getImagePath(individual);
    const storageRef = ref(this.afStorage, path);
    uploadBytes(storageRef, this.fileToUpload!, { contentType: this.fileToUpload!.type })
      .then(() => this.router.navigate(['individuals', this.toIndividualId(individual)]))
      .catch(() => {
        this.alertService.errorMessage(
          'Fehlerhaftes Foto',
          'Das Foto konnte nicht hochgeladen werden. Das Format wird nicht unterstützt oder die maximale Grösse wurde überschritten.',
          10000
        );
        void this.router.navigate(['individuals', this.toIndividualId(individual)]);
      });
  }

  removeUploadedFile(): void {
    this.fileToUpload = null;
  }

  private toIndividualId(individual: Individual): string {
    return `${individual.year}_${individual.individual}`;
  }
}
