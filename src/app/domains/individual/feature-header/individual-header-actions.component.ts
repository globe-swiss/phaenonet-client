import { Component, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { MatFabButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { HeaderViews } from './individual-header.model';

@Component({
  selector: 'app-individual-header-actions',
  templateUrl: './individual-header-actions.component.html',
  styleUrls: ['./individual-header-actions.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatIcon, MatFabButton]
})
export class IndividualHeaderActionsComponent {
  HeaderViews = HeaderViews;
  headerViewSelected = signal<HeaderViews>(HeaderViews.Map);
  selectView = output<HeaderViews>();

  onHeaderViewSelect(type: HeaderViews) {
    this.headerViewSelected.set(type);
    this.selectView.emit(type);
  }
}
