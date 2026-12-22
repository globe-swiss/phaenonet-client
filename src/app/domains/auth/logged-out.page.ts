import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatCard, MatCardActions, MatCardHeader, MatCardSubtitle, MatCardTitle } from '@angular/material/card';
import { RouterLink } from '@angular/router';
import { LOGIN_URL } from '@app/app.routes';
import { TitleService } from '@core/services/title.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  templateUrl: './logged-out.page.html',
  styleUrls: ['./logged-out.page.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatCard, MatCardHeader, MatCardTitle, MatCardSubtitle, MatCardActions, MatButton, RouterLink, TranslatePipe]
})
export class LoggedOutComponent implements OnInit {
  private titleService = inject(TitleService);

  loginUrl = LOGIN_URL;

  ngOnInit(): void {
    this.titleService.setLocation('Abgemeldet');
  }
}
