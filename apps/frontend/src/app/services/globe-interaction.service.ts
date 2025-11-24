import { Injectable } from '@angular/core';
import * as d3 from 'd3';
import { GeoProjection } from 'd3-geo';
import type { Selection } from 'd3-selection';

/**
 * Configuration options for drag rotation behavior.
 */
export interface DragConfig {
  /** Sensitivity multiplier for rotation speed (lower = slower, more precise) */
  sensitivity: number;
}

/**
 * Configuration options for zoom behavior.
 */
export interface ZoomConfig {
  /** Sensitivity multiplier for zoom speed */
  sensitivity: number;
  /** Minimum allowed scale value */
  minScale: number;
  /** Maximum allowed scale value */
  maxScale: number;
}

/**
 * Service responsible for handling user interactions with the globe.
 * Manages drag-to-rotate and scroll-to-zoom behaviors.
 *
 * @example
 * ```typescript
 * interactionService.setupDragBehavior(svg, projection, (rotation) => {
 *   projection.rotate(rotation);
 *   updateGlobe();
 * });
 * ```
 */
@Injectable({
  providedIn: 'root',
})
export class GlobeInteractionService {
  /**
   * Sets up drag behavior to rotate the globe.
   * Tracks mouse movement and calculates rotation deltas for smooth interaction.
   *
   * @param svg - D3 selection of an Element to attach drag behavior to
   * @param projection - D3 geo projection to read current rotation from
   * @param onRotate - Callback invoked with new rotation values during drag
   * @param config - Configuration options for drag sensitivity
   *
   * @example
   * ```typescript
   * setupDragBehavior(svg, projection, (rotation) => {
   *   projection.rotate(rotation);
   *   redrawPaths();
   * }, { sensitivity: 0.25 });
   * ```
   */
  setupDragBehavior(
    svg: Selection<Element, unknown, null, undefined>,
    projection: GeoProjection,
    onRotate: (rotation: [number, number, number]) => void,
    config: DragConfig = { sensitivity: 0.25 }
  ): void {
    let startRotation: [number, number, number] = [0, 0, 0];
    let startPos: [number, number] = [0, 0];

    const drag = d3
      .drag()
      .on('start', (event) => {
        startRotation = projection.rotate() as [number, number, number];
        startPos = [event.x, event.y];
      })
      .on('drag', (event) => {
        const deltaX = event.x - startPos[0];
        const deltaY = event.y - startPos[1];

        const rotation: [number, number, number] = [
          startRotation[0] + deltaX * config.sensitivity,
          startRotation[1] - deltaY * config.sensitivity,
          startRotation[2],
        ];

        onRotate(rotation);
      });

    svg.call(drag);
  }

  /**
   * Sets up mouse wheel behavior to zoom in and out on the globe.
   * Prevents default scroll behavior and applies zoom constraints.
   *
   * @param svg - D3 selection of an Element to attach wheel behavior to
   * @param projection - D3 geo projection to read current scale from
   * @param onZoom - Callback invoked with new scale value during zoom
   * @param config - Configuration options for zoom behavior and limits
   *
   * @example
   * ```typescript
   * setupZoomBehavior(svg, projection, (scale) => {
   *   projection.scale(scale);
   *   redrawPaths();
   * }, { sensitivity: 0.5, minScale: 350, maxScale: 800 });
   * ```
   */
  setupZoomBehavior(
    svg: Selection<Element, unknown, null, undefined>,
    projection: GeoProjection,
    onZoom: (scale: number) => void,
    config: ZoomConfig = { sensitivity: 0.5, minScale: 350, maxScale: 800 }
  ): void {
    svg.on('wheel', (event: WheelEvent) => {
      event.preventDefault();

      const currentScale = projection.scale();
      const delta = -event.deltaY * config.sensitivity;
      const newScale = Math.max(config.minScale, Math.min(config.maxScale, currentScale + delta));

      onZoom(newScale);
    });
  }
}
