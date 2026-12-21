import { AsyncPipe } from '@angular/common';
import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { deleteField } from '@angular/fire/firestore';
import { MatOption } from '@angular/material/core';
import { MatDatepicker, MatDatepickerInput } from '@angular/material/datepicker';
import { MatDialog } from '@angular/material/dialog';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatSelect, MatSelectChange } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { IdLike } from '@core/core.model';
import { TranslatePipe } from '@ngx-translate/core';
import { altitudeLimits } from '@shared/models/altitude-limits.model';
import { Individual } from '@shared/models/individual.model';
import { Observation } from '@shared/models/observation.model';
import { IndividualService } from '@shared/services/individual.service';
import { MasterdataService } from '@shared/services/masterdata.service';
import { UserService } from '@shared/services/user.service';
import { combineLatest, Observable } from 'rxjs';
import { filter, first, map, mergeAll, switchMap } from 'rxjs/operators';
import { PhenophaseObservation, PhenophaseObservationsGroup } from '../shared/individual.model';
import { ObservationService } from '../shared/observation.service';
import { PhenophaseDialogComponent } from './phenophase-dialog.component';

@Component({
  selector: 'app-individual-observation-view',
  templateUrl: './individual-observation.widget.html',
  styleUrls: ['./individual-observation.widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatSelect,
    MatOption,
    MatFormField,
    MatInput,
    MatDatepickerInput,
    MatLabel,
    TranslatePipe,
    MatDatepicker,
    MatIcon,
    MatSuffix,
    AsyncPipe
  ]
})
export class ObservationViewComponent implements OnInit {
  private dialog = inject(MatDialog);
  private observationService = inject(ObservationService);
  private masterdataService = inject(MasterdataService);
  private userService = inject(UserService);
  individualService = inject(IndividualService);
  protected router = inject(Router);
  protected route = inject(ActivatedRoute);

  @Input() individual$!: Observable<Individual>;
  @Input() isEditable$!: Observable<boolean>;
  @Input() isOwn$!: Observable<boolean>;

  phenophaseObservationsGroups$!: Observable<PhenophaseObservationsGroup[]>;
  staticComments: Record<string, string> = {};
  years$!: Observable<{ year: number; composedId: string }[]>;

  ngOnInit(): void {
    const availablePhenophases$ = this.individual$.pipe(
      filter(i => i !== undefined),
      map(i => this.masterdataService.getPhenophases(i.species!)),
      mergeAll()
    );
    const availablePhenophaseGroups$ = this.individual$.pipe(
      filter(i => i !== undefined),
      map(i => this.masterdataService.getPhenophaseGroups(i.species!)),
      mergeAll()
    );
    const individualObservations$ = this.individual$.pipe(
      switchMap(individual => this.observationService.listByIndividual(this.individualService.composedId(individual)))
    );
    const availableComments$ = this.masterdataService.getComments();

    // combine the available phenophases with the existing observations
    this.phenophaseObservationsGroups$ = combineLatest([
      this.individual$,
      availablePhenophaseGroups$,
      availablePhenophases$,
      individualObservations$,
      availableComments$
    ]).pipe(
      filter(o => o[0] !== undefined),
      map(([individual, phenophaseGroups, phenophases, observations, comments]) => {
        comments.forEach(element => {
          this.staticComments[element.id] = element.de;
        });

        return phenophaseGroups.map(phenophaseGroup => {
          const phenophaseObservations = phenophases
            .filter(p => p.group_id === phenophaseGroup.id)
            .map(p => {
              return {
                phenophase: p,
                limits: altitudeLimits(
                  individual.altitude,
                  this.masterdataService.getLimits(individual.species!, p.id),
                  this.masterdataService.getPhenoYear()
                ),
                observation: observations.find((o: Observation) => o.phenophase === p.id) ?? null,
                availableComments: comments.filter(a => p.comments?.find(commentId => commentId === a.id))
              };
            });

          const hasObservations = phenophaseObservations.find(po => po.observation !== null) !== undefined;

          return {
            phenophaseGroup: phenophaseGroup,
            phenophaseObservations: phenophaseObservations,
            hasObservations: hasObservations
          };
        });
      })
    );
    this.years$ = combineLatest([this.individual$, this.isOwn$]).pipe(
      switchMap(([individual, isOwn]) => this.individualService.getSelectableIndividuals(individual.individual, isOwn)),
      map(individuals =>
        individuals.map(i => ({
          year: i.year,
          composedId: this.individualService.composedId(i)
        }))
      )
    );
  }

  editPhenophaseDate(phenophaseObservation: PhenophaseObservation): void {
    const dialogRef = this.dialog.open(PhenophaseDialogComponent, {
      width: '615px',
      panelClass: 'phenonet-dialog-component',
      disableClose: true,
      data: {
        phenophase: phenophaseObservation.phenophase,
        limits: phenophaseObservation.limits,
        observation: phenophaseObservation.observation ?? ({} as Observation),
        availableComments: phenophaseObservation.availableComments
      }
    });

    dialogRef.afterClosed().subscribe((result: PhenophaseObservation) => {
      // discard result if empty or no data was selected (fixme -> disable button in form)
      if (result && result.observation?.date) {
        combineLatest([this.individual$, this.userService.getSource()])
          .pipe(first())
          .subscribe(([detail, source]) => {
            const observation = result.observation;
            if (observation) {
              // fix undefined comment #28
              if (observation.comment === undefined) {
                observation.comment = deleteField();
              }
              // if this is a new observation the created date is not set
              if (!observation.created) {
                observation.individual = detail.individual;
                observation.individual_id = this.individualService.composedId(detail);
                observation.phenophase = result.phenophase.id;
                observation.species = detail.species!;
                observation.year = detail.year;
                observation.user = detail.user;
                observation.source = source;
              }

              const observationId = [
                observation.individual,
                observation.year,
                observation.species,
                observation.phenophase
              ].join('_');

              this.observationService.upsert(
                'IndividualObservationWidget.upsertObservation',
                observation,
                observationId
              );
            }
          });
      } else if (!result?.observation?.date) {
        // delete observation
        if (phenophaseObservation.observation) {
          void this.observationService.delete(
            'IndividualObservationWidget.deleteObservation',
            (<IdLike>(<unknown>phenophaseObservation.observation)).id
          );
        }
      }
    });
  }

  async selectYear(event: MatSelectChange) {
    await this.router.navigate(['..', event.value as string], {
      relativeTo: this.route
    });
  }
}
