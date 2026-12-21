import { AsyncPipe } from '@angular/common';
import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { BehaviorSubject, Observable } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ActivityItemComponent } from './activity-item.component';
import { Activity } from './activity.model';
import { ActivityService } from './activity.service';

@Component({
  selector: 'app-activity',
  templateUrl: './activity.widget.html',
  styleUrls: ['./activity.widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [ActivityItemComponent, MatButton, AsyncPipe]
})
export class ActivityComponent implements OnInit {
  private activityService = inject(ActivityService);

  @Input() userId!: string;

  private limitActivities$ = new BehaviorSubject<number>(8);
  activities$!: Observable<Activity[]>;

  ngOnInit() {
    this.activities$ = this.limitActivities$.pipe(
      switchMap(limit => this.activityService.listByUser(this.userId, limit))
    );
  }

  /**
   * show 1000 for now
   */
  showAllActivities() {
    this.limitActivities$.next(1000);
  }
}
