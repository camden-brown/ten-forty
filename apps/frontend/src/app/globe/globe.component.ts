import {
  Component,
  ElementRef,
  OnInit,
  OnDestroy,
  viewChild,
  signal,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { GeoProjection, GeoPath } from 'd3-geo';
import { WorldDataService } from '../services/world-data.service';
import { GlobeRendererService, D3Selection, D3GroupSelection } from '../services/globe-renderer.service';
import { GlobeInteractionService } from '../services/globe-interaction.service';

@Component({
  selector: 'app-globe',
  template: `
    <div class="globe-container">
      <h1>Interactive 3D Globe</h1>
      <svg #globeSvg class="globe-svg"></svg>
      <div class="instructions">
        <p>Drag to rotate • Scroll to zoom</p>
        <p>
          {{ rotation().toFixed(1) }}° rotation • {{ ((scale() / 350) * 100).toFixed(0) }}% zoom
        </p>
      </div>
    </div>
  `,
  styleUrl: './globe.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlobeComponent implements OnInit, OnDestroy {
  private svgElement = viewChild.required<ElementRef<SVGElement>>('globeSvg');
  private worldDataService = inject(WorldDataService);
  private rendererService = inject(GlobeRendererService);
  private interactionService = inject(GlobeInteractionService);

  rotation = signal(0);
  scale = signal(350);

  private projection!: GeoProjection;
  private path!: GeoPath;
  private svg!: D3Selection;
  private g!: D3GroupSelection;
  private config = {
    width: 800,
    height: 800,
    initialScale: 350,
    minScale: 350,
    maxScale: 800,
    rotateSensitivity: 0.25,
    zoomSensitivity: 0.5,
  };

  ngOnInit() {
    this.initializeGlobe();
    this.loadWorldData();
  }

  ngOnDestroy() {}

  private initializeGlobe() {
    const element = this.svgElement().nativeElement;
    this.svg = this.rendererService.initializeSvg(element, this.config);
    this.projection = this.rendererService.createProjection(this.config);
    this.path = this.rendererService.createPath(this.projection);
    this.g = this.svg.append('g');

    this.rendererService.renderSphere(this.g, this.path);
    this.rendererService.renderGraticule(this.g, this.path);

    this.setupInteractions();
  }

  private async loadWorldData() {
    const worldData = await this.worldDataService.loadWorldData();
    if (worldData) {
      this.rendererService.renderCountries(this.g, this.path, worldData);
    }
  }

  private setupInteractions() {
    this.interactionService.setupDragBehavior(
      this.svg,
      this.projection,
      (rotation) => {
        const clampedRotation = this.rendererService.clampRotation(rotation);
        this.projection.rotate(clampedRotation);
        this.rendererService.updatePaths(this.g, this.path);
        this.rotation.set(clampedRotation[0]);
      },
      { sensitivity: this.config.rotateSensitivity }
    );

    this.interactionService.setupZoomBehavior(
      this.svg,
      this.projection,
      (scale) => {
        this.projection.scale(scale);
        this.rendererService.updatePaths(this.g, this.path);
        this.scale.set(scale);
      },
      {
        sensitivity: this.config.zoomSensitivity,
        minScale: this.config.minScale,
        maxScale: this.config.maxScale,
      }
    );
  }
}
