import { AsyncPipe } from '@angular/common';
import { Component, Input, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { GoogleMap, MapMarker } from '@angular/google-maps';
import { basemaps, MapType } from '@shared/models/basemaps.model';
import { Individual } from '@shared/models/individual.model';
import { IndividualService } from '@shared/services/individual.service';
import { MasterdataService } from '@shared/services/masterdata.service';
import { Observable, ReplaySubject } from 'rxjs';
import { filter, map, mergeAll } from 'rxjs/operators';

@Component({
  selector: 'app-individual-header-map',
  templateUrl: './individual-header-map.widget.html',
  styleUrls: ['./individual-header-map.widget.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [GoogleMap, MapMarker, AsyncPipe]
})
export class IndividualHeaderMapComponent implements OnInit {
  private individualService = inject(IndividualService);
  private masterdataService = inject(MasterdataService);

  @Input() individual$!: ReplaySubject<Individual>;

  mapOptions!: google.maps.MapOptions;
  markerOptions$!: Observable<google.maps.MarkerOptions>;
  center$!: Observable<google.maps.LatLngLiteral>;

  imageUrl$!: Observable<string>;

  ngOnInit(): void {
    this.mapOptions = {
      mapTypeId: basemaps[MapType.TERRAIN].mapTypeID,
      styles: basemaps[MapType.TERRAIN].styles,
      mapTypeControl: false,
      fullscreenControl: false,
      streetViewControl: false,
      minZoom: 8,
      zoom: 13,
      draggable: false,
      zoomControl: true,
      scrollwheel: true,
      gestureHandling: 'none',
      disableDefaultUI: true,
      keyboardShortcuts: false
    };

    this.markerOptions$ = this.individual$.pipe(
      filter(i => i !== undefined),
      map(i => ({
        clickable: false,
        icon: this.masterdataService.individualToIcon(i)
      }))
    );

    this.center$ = this.individual$.pipe(
      filter(i => i !== undefined),
      map(i => i.geopos)
    );

    this.imageUrl$ = this.individual$.pipe(
      filter(individual => individual !== undefined),
      map(individual => this.individualService.getImageUrl(individual, true)),
      mergeAll()
    ) as Observable<string>;
  }
}
