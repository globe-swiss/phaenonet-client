import { AsyncPipe } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatOption } from '@angular/material/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatSelect, MatSelectChange } from '@angular/material/select';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TitleService } from '@core/services/title.service';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { IndividualPhenophase } from '@shared/models/individual-phenophase.model';
import { IndividualService } from '@shared/services/individual.service'; //fixme
import { MasterdataService } from '@shared/services/masterdata.service';
import { combineLatest, Observable } from 'rxjs';
import { map, switchMap } from 'rxjs/operators';
import { ObservationItemComponent } from '../shared/observation-item.component';

interface Data {
  year: number;
  species: string | null;
  speciesText: string;
  id: string | null;
  avaiableYears: number[];
}
@Component({
  templateUrl: './observation-species.page.html',
  styleUrls: ['./observation-species.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, MatIcon, MatSelect, MatOption, ObservationItemComponent, AsyncPipe, TranslatePipe]
})
export class ProfileSpeciesComponent implements OnInit {
  private titleService = inject(TitleService);
  protected route = inject(ActivatedRoute);
  dialog = inject(MatDialog);
  private individualService = inject(IndividualService);
  private masterdataService = inject(MasterdataService);
  protected router = inject(Router);
  private translateService = inject(TranslateService);

  latestIndividualObservations$!: Observable<IndividualPhenophase[]>;
  data$!: Observable<Data>;

  ngOnInit(): void {
    this.data$ = combineLatest([
      this.route.paramMap,
      this.masterdataService.phenoYear$,
      this.masterdataService.availableYears$
    ]).pipe(
      map(([params, phenoYear, avaiableYears]) => {
        const species = params.get('species');
        const speciesText = this.translateService.instant(species ?? '') as string;

        const yearS = params.get('year');
        const yearP = parseInt(yearS!, 10);
        const year = avaiableYears.includes(yearP) ? yearP : phenoYear;

        const id = params.get('id');

        this.titleService.setLocation('species');

        return { year, species, speciesText, id, avaiableYears };
      })
    );

    this.latestIndividualObservations$ = this.data$.pipe(
      switchMap(({ year, id, species }) => {
        return this.individualService
          .getIndividualPhenohases(this.individualService.listByUserAndSpecies(id!, year, species!.toUpperCase()))
          .pipe(map(individuals => individuals.sort((l, r) => l.individual.name.localeCompare(r.individual.name))));
      })
    );
  }

  async selectYear(event: MatSelectChange) {
    await this.router.navigate(['../../year', event.value as number], {
      relativeTo: this.route
    });
  }
}
