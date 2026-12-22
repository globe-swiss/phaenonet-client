import { Component, Input, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MaybeIdLike } from '@core/core.model';
import { TranslatePipe } from '@ngx-translate/core';
import { UserSubscriptionButtonComponent } from '@shared/components/feature-subscription/user-subscription.widget';
import { ShortdatePipe } from '@shared/utils/shortdate.pipe';
import { Invite } from './invite.model';
import { InviteService } from './invite.service';

@Component({
  selector: 'app-invite-item',
  templateUrl: './invite-item.widget.html',
  styleUrls: ['./invite-item.widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, UserSubscriptionButtonComponent, MatButton, TranslatePipe, ShortdatePipe]
})
export class InviteItemComponent {
  private inviteService = inject(InviteService);

  @Input() item!: Invite & MaybeIdLike;

  resendInvite(): void {
    if (this.item.id) {
      this.inviteService.resendInvite(this.item, this.item.id);
    }
  }

  deleteInvite(): void {
    if (this.item.id) {
      this.inviteService.deleteInvite(this.item.id);
    }
  }
}
