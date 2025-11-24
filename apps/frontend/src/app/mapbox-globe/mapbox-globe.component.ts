import {
  Component,
  ElementRef,
  OnInit,
  OnDestroy,
  viewChild,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import mapboxgl from 'mapbox-gl';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-mapbox-globe',
  template: `
    <div class="mapbox-container">
      <div #mapContainer class="map-container"></div>
      <div class="overlay">
        <h1>Interactive Mapbox Globe</h1>
        <div class="instructions">
          <p>Drag to rotate • Scroll to zoom • Right-click drag to tilt</p>
          <p>Zoom: {{ zoom().toFixed(1) }} • Pitch: {{ pitch().toFixed(0) }}°</p>
        </div>
      </div>
      @if (showApiNotice()) {
      <div class="api-notice">
        <p>⚠️ Note: Mapbox requires an API token. Add your token to the component.</p>
      </div>
      }
    </div>
  `,
  styleUrl: './mapbox-globe.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MapboxGlobeComponent implements OnInit, OnDestroy {
  private mapContainer = viewChild.required<ElementRef<HTMLDivElement>>('mapContainer');
  private map?: mapboxgl.Map;

  zoom = signal(0);
  pitch = signal(0);
  showApiNotice = signal(true);

  private readonly MAPBOX_TOKEN = environment.mapboxToken;

  ngOnInit() {
    this.initializeMap();
  }

  ngOnDestroy() {
    this.map?.remove();
  }

  private initializeMap() {
    // Set the Mapbox access token
    mapboxgl.accessToken = this.MAPBOX_TOKEN;

    const container = this.mapContainer().nativeElement;

    // Create the map with globe projection and minimal style
    this.map = new mapboxgl.Map({
      container,
      style: {
        version: 8,
        glyphs: 'mapbox://fonts/mapbox/{fontstack}/{range}.pbf',
        sources: {
          countries: {
            type: 'vector',
            url: 'mapbox://mapbox.country-boundaries-v1',
          },
          admin: {
            type: 'vector',
            url: 'mapbox://mapbox.mapbox-streets-v8',
          },
          'selected-country-label': {
            type: 'geojson',
            data: {
              type: 'FeatureCollection',
              features: [],
            },
          },
        },
        layers: [
          {
            id: 'background',
            type: 'background',
            paint: {
              'background-color': '#1a1a2e',
            },
          },
          {
            id: 'countries-fill',
            type: 'fill',
            source: 'countries',
            'source-layer': 'country_boundaries',
            paint: {
              'fill-color': '#2e3a59',
              'fill-opacity': 0.8,
            },
          },
          {
            id: 'admin-1-boundary',
            type: 'line',
            source: 'admin',
            'source-layer': 'admin',
            filter: ['all', ['==', 'admin_level', 1], ['==', 'iso_3166_1', '']],
            paint: {
              'line-color': '#8fa4d4',
              'line-width': 1,
              'line-opacity': 0.6,
              'line-dasharray': [3, 2],
            },
          },
          {
            id: 'country-label',
            type: 'symbol',
            source: 'selected-country-label',
            layout: {
              'text-field': ['get', 'name'],
              'text-font': ['Roboto Medium', 'Arial Unicode MS Bold'],
              'text-size': 16,
              'text-transform': 'uppercase',
              'text-letter-spacing': 0.15,
            },
            paint: {
              'text-color': '#ffffff',
              'text-halo-color': '#1a1a2e',
              'text-halo-width': 3,
              'text-opacity': 1,
            },
          },
          {
            id: 'countries-outline',
            type: 'line',
            source: 'countries',
            'source-layer': 'country_boundaries',
            paint: {
              'line-color': '#6496ff',
              'line-width': 1,
              'line-opacity': 0.6,
            },
          },
        ],
      },
      projection: { name: 'globe' },
      center: [0, 20],
      zoom: 1.5,
      pitch: 0,
    });

    // Update signals when map moves
    this.map.on('move', () => {
      if (this.map) {
        this.zoom.set(this.map.getZoom());
        this.pitch.set(this.map.getPitch());
      }
    });

    // Add space background without atmosphere haze
    this.map.on('style.load', () => {
      if (this.map) {
        this.map.setFog({
          color: '#1a1a2e',
          'high-color': '#1a1a2e',
          'horizon-blend': 0,
          'space-color': '#0b0b19',
          'star-intensity': 0.6,
        });
      }
    });

    // Add click event to show admin boundaries for selected country
    this.map.on('click', (e) => {
      if (this.map) {
        const features = this.map.queryRenderedFeatures(e.point, {
          layers: ['countries-fill'],
        });

        if (features.length > 0) {
          const country = features[0];
          const countryCode = country.properties?.['iso_3166_1'];

          console.log('Clicked country:', country.properties?.['name_en'], countryCode);

          if (countryCode) {
            // Update filter to show admin boundaries
            const boundaryFilter = [
              'all',
              ['==', 'admin_level', 1],
              ['==', 'iso_3166_1', countryCode],
            ];
            this.map.setFilter('admin-1-boundary', boundaryFilter);

            // Create a single point label at the clicked location
            const labelSource = this.map.getSource(
              'selected-country-label'
            ) as mapboxgl.GeoJSONSource;
            if (labelSource) {
              labelSource.setData({
                type: 'FeatureCollection',
                features: [
                  {
                    type: 'Feature',
                    geometry: {
                      type: 'Point',
                      coordinates: [e.lngLat.lng, e.lngLat.lat],
                    },
                    properties: {
                      name: country.properties?.['name_en'] || 'Country',
                    },
                  },
                ],
              });
            }
          }
        } else {
          // Clicked outside a country, hide admin boundaries and label
          this.map.setFilter('admin-1-boundary', [
            'all',
            ['==', 'admin_level', 1],
            ['==', 'iso_3166_1', ''],
          ] as any);

          const labelSource = this.map.getSource(
            'selected-country-label'
          ) as mapboxgl.GeoJSONSource;
          if (labelSource) {
            labelSource.setData({
              type: 'FeatureCollection',
              features: [],
            });
          }
        }
      }
    });
  }
}
