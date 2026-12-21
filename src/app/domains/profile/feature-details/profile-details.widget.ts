import { AsyncPipe } from '@angular/common';
import { Component, Input, OnInit, Signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { Router, RouterLink } from '@angular/router';
import { LOGGED_OUT_URL } from '@app/app.routes';
import { AlertService, Level } from '@core/services/alert.service';
import { AuthService } from '@core/services/auth.service';
import { TranslatePipe } from '@ngx-translate/core';
import { PublicUser } from '@shared/models/public-user.model';
import { UserService } from '@shared/services/user.service';
import { CopyClipboardDirective } from '@shared/utils/copy-clipboard.directive';
import { Observable, ReplaySubject } from 'rxjs';
import { filter, map } from 'rxjs/operators';

@Component({
  selector: 'app-profile-details',
  templateUrl: './profile-details.widget.html',
  styleUrls: ['./profile-details.widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [TranslatePipe, MatIcon, MatTooltip, MatIconButton, CopyClipboardDirective, MatButton, RouterLink, AsyncPipe]
})
export class ProfileDetailsComponent implements OnInit {
  protected authService = inject(AuthService);
  protected alertService = inject(AlertService);
  private userService = inject(UserService);
  private router = inject(Router);

  @Input() userId!: string;
  @Input() user$!: ReplaySubject<PublicUser>;

  nickname$!: Observable<string>;
  firstname$!: Observable<string>;
  lastname$!: Observable<string>;
  email!: Signal<string | null>;
  locale$!: Observable<string>;
  isRanger$!: Observable<boolean>;

  ngOnInit(): void {
    this.email = this.authService.email;
    const user$ = this.userService.user$.pipe(filter(u => u != null));
    this.nickname$ = user$.pipe(map(u => u.nickname));
    this.firstname$ = user$.pipe(map(u => u.firstname));
    this.lastname$ = user$.pipe(map(u => u.lastname));
    this.locale$ = user$.pipe(map(u => u.locale));
    this.isRanger$ = this.userService.isRanger();
  }

  get profileLink(): string {
    return window.location.origin + '/profile/' + this.userId;
  }

  notifyCopied(): void {
    this.alertService.alertMessage({
      title: 'Profil-Link',
      message: 'Der Link zum Profil wurde in die Zwischenablage kopiert.',
      level: Level.INFO,
      messageParams: [],
      titleParams: Object,
      duration: null
    });
  }

  logout(): void {
    this.authService.logout();
    void this.router.navigate([LOGGED_OUT_URL]);
  }
}
