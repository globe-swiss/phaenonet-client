import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { StatisticsFilterService } from '../shared/statistics-filter.service';

import { AsyncPipe } from '@angular/common';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatIconButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatSelect } from '@angular/material/select';
import { MatTooltip } from '@angular/material/tooltip';
import { AllType, allValue, SourceType, sourceValues, TranslatableFilterType } from '@shared/models/source-type.model';
import { Observable, of, Subscription } from 'rxjs';
import { AltitudeGroup, AnalyticsType } from '../shared/statistics-common.model';
import {
  altitudeGroupValues,
  FilterGraphType,
  StatisticFilters,
  YearFilterType
} from '../shared/statistics-filter.model';

@Component({
  selector: 'app-statistics-filter',
  templateUrl: './statistics-filter.widget.html',
  styleUrls: ['./statistics-filter.widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    TranslatePipe,
    MatOption,
    MatSelect,
    MatLabel,
    MatFormField,
    MatIcon,
    MatIconButton,
    MatTooltip,
    AsyncPipe
  ]
})
export class StatisticFilterComponent implements OnInit {
  private statisticsFilterService = inject(StatisticsFilterService);
  private fb = inject(FormBuilder);

  private subscriptions = new Subscription();

  filter: FormGroup<{
    year: FormControl<YearFilterType | null>;
    datasource: FormControl<AllType | SourceType | null>;
    analyticsType: FormControl<AnalyticsType | null>;
    species: FormControl<string | null>;
    phenophase: FormControl<string | null>;
    altitude: FormControl<AllType | AltitudeGroup | null>;
    graph: FormControl<FilterGraphType | null>;
  }>;

  selectableYears$!: Observable<string[]>;
  selectableSources$!: Observable<(AllType | SourceType)[]>;
  selectableAnalyticsTypes$!: Observable<AnalyticsType[]>;
  selectableSpecies$!: Observable<TranslatableFilterType[]>;
  selectablePhenophases$!: Observable<TranslatableFilterType[]>;
  selectableAltitudeGroups$!: Observable<(AllType | AltitudeGroup)[]>;

  constructor() {
    this.filter = this.fb.group({
      year: [null],
      datasource: [null],
      analyticsType: [null],
      species: [null],
      phenophase: [null],
      altitude: [null],
      graph: [null]
    }) as unknown as FormGroup<{
      year: FormControl<YearFilterType | null>;
      datasource: FormControl<AllType | SourceType | null>;
      analyticsType: FormControl<AnalyticsType | null>;
      species: FormControl<string | null>;
      phenophase: FormControl<string | null>;
      altitude: FormControl<AllType | AltitudeGroup | null>;
      graph: FormControl<FilterGraphType | null>;
    }>;
  }

  ngOnInit() {
    // bind filter values to form
    this.subscriptions.add(
      this.statisticsFilterService.currentFilters$.subscribe(cf => {
        this.filter.setValue({
          year: cf.year,
          datasource: cf.datasource,
          analyticsType: cf.analyticsType,
          species: cf.species,
          phenophase: cf.phenophase,
          altitude: cf.altitude,
          graph: cf.graph
        });
      })
    );

    this.subscriptions.add(
      this.filter.valueChanges.subscribe(value => {
        this.statisticsFilterService.updateFilters(value as Partial<StatisticFilters>);
      })
    );

    // dynamic filters
    this.selectableYears$ = this.statisticsFilterService.getSelectableYears();
    this.selectableSources$ = of([allValue, ...sourceValues]);
    this.selectableAnalyticsTypes$ = this.statisticsFilterService.getSelectableAnalyticsTypes();
    this.selectableSpecies$ = this.statisticsFilterService.getSelectableSpecies();
    this.selectablePhenophases$ = this.statisticsFilterService.getSelectablePhenophases();
    this.selectableAltitudeGroups$ = of([allValue, ...altitudeGroupValues]);
  }
}
