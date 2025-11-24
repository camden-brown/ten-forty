import { Injectable } from '@angular/core';
import * as d3 from 'd3';
import { geoOrthographic, geoPath, GeoProjection, GeoPath } from 'd3-geo';
import type { Selection } from 'd3-selection';

/**
 * D3 selection type for SVG elements (uses Element base type for compatibility with D3 behaviors)
 */
export type D3Selection = Selection<Element, unknown, null, undefined>;

/**
 * D3 selection type for SVG group elements
 */
export type D3GroupSelection = Selection<SVGGElement, unknown, null, undefined>;

/**
 * Configuration options for globe rendering and interaction behavior.
 */
export interface GlobeConfig {
  /** Width of the SVG canvas in pixels */
  width: number;
  /** Height of the SVG canvas in pixels */
  height: number;
  /** Initial scale/zoom level of the globe */
  initialScale: number;
  /** Minimum allowed scale (prevents zooming out too far) */
  minScale: number;
  /** Maximum allowed scale (prevents zooming in too far) */
  maxScale: number;
  /** Sensitivity multiplier for rotation drag interactions (0-1) */
  rotateSensitivity: number;
  /** Sensitivity multiplier for zoom scroll interactions */
  zoomSensitivity: number;
}

/**
 * Represents the current state of the globe visualization.
 */
export interface GlobeState {
  /** Current rotation as [longitude, latitude, roll] in degrees */
  rotation: [number, number, number];
  /** Current scale/zoom level */
  scale: number;
}

/**
 * Service responsible for rendering and managing D3.js globe visualizations.
 * Handles projection creation, SVG initialization, and rendering of geographic features.
 *
 * @example
 * ```typescript
 * const projection = rendererService.createProjection({ initialScale: 400 });
 * const path = rendererService.createPath(projection);
 * rendererService.renderSphere(g, path);
 * ```
 */
@Injectable({
  providedIn: 'root',
})
export class GlobeRendererService {
  /** Default configuration values for globe rendering */
  private defaultConfig: GlobeConfig = {
    width: 800,
    height: 800,
    initialScale: 350,
    minScale: 350,
    maxScale: 800,
    rotateSensitivity: 0.25,
    zoomSensitivity: 0.5,
  };

  /**
   * Creates an orthographic projection for 3D globe rendering.
   *
   * @param config - Partial configuration to override defaults
   * @returns D3 orthographic projection configured for globe display
   */
  createProjection(config: Partial<GlobeConfig> = {}): GeoProjection {
    const cfg = { ...this.defaultConfig, ...config };

    return geoOrthographic()
      .scale(cfg.initialScale)
      .translate([cfg.width / 2, cfg.height / 2])
      .clipAngle(90);
  }

  /**
   * Creates a D3 geographic path generator using the provided projection.
   *
   * @param projection - D3 projection to use for path generation
   * @returns D3 path generator for rendering geographic features
   */
  createPath(projection: GeoProjection): GeoPath {
    return geoPath().projection(projection);
  }

  /**
   * Initializes an SVG element with appropriate dimensions.
   *
   * @param element - Native SVG element to initialize
   * @param config - Partial configuration to override defaults
   * @returns D3 selection of the initialized SVG element
   */
  initializeSvg(element: SVGElement, config: Partial<GlobeConfig> = {}): D3Selection {
    const cfg = { ...this.defaultConfig, ...config };
    return d3
      .select(element)
      .attr('width', cfg.width)
      .attr('height', cfg.height) as unknown as D3Selection;
  }

  /**
   * Renders the sphere (ocean) background of the globe.
   *
   * @param g - D3 selection of the container group element
   * @param path - D3 path generator for rendering
   */
  renderSphere(g: D3GroupSelection, path: GeoPath): void {
    g.append('path')
      .datum({ type: 'Sphere' })
      .attr('class', 'sphere')
      .attr('d', (d) => path(d as never));
  }

  /**
   * Renders the graticule (latitude/longitude grid lines) on the globe.
   *
   * @param g - D3 selection of the container group element
   * @param path - D3 path generator for rendering
   */
  renderGraticule(g: D3GroupSelection, path: GeoPath): void {
    const graticule = d3.geoGraticule();
    g.append('path')
      .datum(graticule)
      .attr('class', 'graticule')
      .attr('d', (d) => path(d as never));
  }

  /**
   * Renders country boundaries on the globe from world data.
   *
   * @param g - D3 selection of the container group element
   * @param path - D3 path generator for rendering
   * @param worldData - GeoJSON feature collection containing country geometries
   */
  renderCountries(g: D3GroupSelection, path: GeoPath, worldData: { features: unknown[] }): void {
    console.log('Rendering countries:', {
      featureCount: worldData?.features?.length || 0,
      worldData,
    });

    const countries = g
      .selectAll('.country')
      .data(worldData.features)
      .enter()
      .append('path')
      .attr('class', 'country')
      .attr('d', (d) => path(d as never));

    console.log('Countries rendered:', countries.size());
  }

  /**
   * Updates all paths in the globe after projection changes (rotation or zoom).
   * Call this after modifying projection to redraw geographic features.
   *
   * @param g - D3 selection of the container group element
   * @param path - D3 path generator for rendering
   */
  updatePaths(g: D3GroupSelection, path: GeoPath): void {
    g.selectAll('path').attr('d', (d) => path(d as never));
  }

  /**
   * Clamps latitude rotation to prevent the globe from flipping upside down.
   * Restricts latitude to [-90, 90] degrees while preserving longitude and roll.
   *
   * @param rotation - Current rotation as [longitude, latitude, roll]
   * @returns Clamped rotation with latitude constrained to valid range
   */
  clampRotation(rotation: [number, number, number]): [number, number, number] {
    return [rotation[0], Math.max(-90, Math.min(90, rotation[1])), rotation[2]];
  }

  /**
   * Clamps scale value to stay within configured min/max bounds.
   * Prevents zooming too far in or out beyond usable ranges.
   *
   * @param scale - Desired scale value
   * @param config - Partial configuration to override default scale limits
   * @returns Clamped scale value within valid range
   */
  clampScale(scale: number, config: Partial<GlobeConfig> = {}): number {
    const cfg = { ...this.defaultConfig, ...config };
    return Math.max(cfg.minScale, Math.min(cfg.maxScale, scale));
  }
}
