import { Component, Signal, inject, ChangeDetectionStrategy } from '@angular/core';
import { AuthService } from '@core/services/auth.service';
import { InviteListComponent } from './invite-list.widget';

@Component({
  selector: 'app-invite',
  templateUrl: './invite.widget.html',
  styleUrls: ['./invite.widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [InviteListComponent]
})
export class InviteComponent {
  private authService = inject(AuthService);

  detailId: Signal<string | null>;

  constructor() {
    this.detailId = this.authService.uid;
  }
}
