import { AsyncPipe } from '@angular/common';
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { IndividualPhenophase } from '@shared/models/individual-phenophase.model';
import { PublicUser } from '@shared/models/public-user.model';
import { IndividualService } from '@shared/services/individual.service'; // fixme
import { UserService } from '@shared/services/user.service';
import { BehaviorSubject, Observable } from 'rxjs';
import { ObservationItemComponent } from '../shared/observation-item.component';
import { UserItemComponent } from './user-item.component';

@Component({
  selector: 'app-follow-list',
  templateUrl: './follow-list.widget.html',
  styleUrls: ['./follow-list.widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [UserItemComponent, ObservationItemComponent, MatButton, RouterLink, AsyncPipe]
})
export class FollowListComponent implements OnInit {
  private individualService = inject(IndividualService);
  private userService = inject(UserService);

  followedIndividuals$!: Observable<IndividualPhenophase[]>;
  followedUsers$!: Observable<PublicUser[]>;
  limit$ = new BehaviorSubject<number>(1);

  ngOnInit(): void {
    this.followedIndividuals$ = this.individualService.getIndividualPhenohases(
      this.userService.getFollowedIndividuals(this.limit$)
    );
    this.followedUsers$ = this.userService.getFollowedUsers(this.limit$);
  }

  showMore() {
    this.limit$.next(this.limit$.value + 50);
  }
}
