import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { IndividualPhenophase } from '@shared/models/individual-phenophase.model';
import { MasterdataService } from '@shared/services/masterdata.service';
import { formatShortDate } from '@shared/utils/formatDate';

@Component({
  selector: 'app-observation-species-item',
  templateUrl: './observation-species-item.component.html',
  styleUrls: ['./observation-species-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, TranslatePipe, MatIcon]
})
export class ObservationSpeciesItemComponent {
  private masterdataService = inject(MasterdataService);

  @Input() species!: string;
  @Input() items!: IndividualPhenophase[];
  @Input() userId!: string;
  @Input() year!: number;

  getColor(phenophase: string): string {
    return this.masterdataService.getColor(phenophase) ?? '';
  }

  getLastObservationDate(): string | undefined {
    const lastObservationsSeconds = this.items
      .filter(i => i.individual.last_observation_date)
      .map(i => i.individual.last_observation_date!.seconds);

    return lastObservationsSeconds.length > 0
      ? formatShortDate(new Date(Math.max(...lastObservationsSeconds) * 1000))
      : undefined;
  }

  getIconPath(): string {
    return this.masterdataService.getIndividualIconPath(this.species);
  }

  getSpecies() {
    return this.items[0].species;
  }
}
