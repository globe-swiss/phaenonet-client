import { DecimalPipe } from '@angular/common';
import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { SensorLiveData } from '@shared/models/individual.model';

@Component({
  selector: 'app-sensors-badge',
  templateUrl: './sensors-badge.component.html',
  styleUrls: ['./sensors-badge.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DecimalPipe]
})
export class SensorsBadgeComponent {
  @Input() sensorLiveData!: SensorLiveData;
}
