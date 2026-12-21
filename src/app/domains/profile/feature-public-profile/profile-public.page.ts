import { AsyncPipe } from '@angular/common';
import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { AlertService, Level } from '@core/services/alert.service';
import { AuthService } from '@core/services/auth.service';
import { TranslatePipe } from '@ngx-translate/core';
import { UserSubscriptionButtonComponent } from '@shared/components/feature-subscription/user-subscription.widget';
import { PublicUser } from '@shared/models/public-user.model';
import { PublicUserService } from '@shared/services/public-user.service';
import { CopyClipboardDirective } from '@shared/utils/copy-clipboard.directive';
import { Observable, ReplaySubject } from 'rxjs';
import { map } from 'rxjs/operators';

@Component({
  selector: 'app-profile-public',
  templateUrl: './profile-public.page.html',
  styleUrls: ['./profile-public.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    MatIconButton,
    MatTooltip,
    MatIcon,
    CopyClipboardDirective,
    UserSubscriptionButtonComponent,
    AsyncPipe,
    TranslatePipe
  ]
})
export class ProfilePublicComponent implements OnInit {
  protected authService = inject(AuthService);
  protected alertService = inject(AlertService);
  private publicUserService = inject(PublicUserService);

  @Input() userId!: string;
  @Input() user$!: ReplaySubject<PublicUser>;

  isLoggedIn!: boolean;
  nickname$!: Observable<string>;
  isRanger$!: Observable<boolean>;

  ngOnInit(): void {
    this.isLoggedIn = this.authService.authenticated();

    this.nickname$ = this.user$.pipe(map(u => u.nickname));
    this.isRanger$ = this.publicUserService.isRanger(this.user$);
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
}
