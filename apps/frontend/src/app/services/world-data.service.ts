import { Injectable, signal } from '@angular/core';
import { feature } from 'topojson-client';
import type { Topology, Objects } from 'topojson-specification';
import type { WorldData } from '../shared/interfaces/topology.interface';

/**
 * Service responsible for loading and caching world geography data.
 * Provides TopoJSON to GeoJSON conversion and manages loading state.
 *
 * @example
 * ```typescript
 * const worldData = await worldDataService.loadWorldData();
 * if (worldData) {
 *   // Render countries
 * }
 * ```
 */
@Injectable({
  providedIn: 'root',
})
export class WorldDataService {
  private readonly worldAtlasUrl = '/data/countries-110m.json';
  private cachedWorldData = signal<WorldData | null>(null);
  private loading = signal(false);
  private error = signal<string | null>(null);
  private loadPromise: Promise<WorldData | null> | null = null;

  /** Read-only signal containing the cached world data */
  readonly worldData = this.cachedWorldData.asReadonly();

  /** Read-only signal indicating if data is currently being loaded */
  readonly isLoading = this.loading.asReadonly();

  /** Read-only signal containing any error message from the last load attempt */
  readonly loadError = this.error.asReadonly();

  /**
   * Loads world geography data from the local assets.
   * Returns cached data if available, or reuses in-flight requests.
   *
   * @returns Promise resolving to WorldData or null if loading fails
   */
  async loadWorldData(): Promise<WorldData | null> {
    if (this.cachedWorldData()) {
      return this.cachedWorldData();
    }

    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = this.fetchAndProcessWorldData();
    return this.loadPromise;
  }

  /**
   * Clears all cached data and resets error state.
   * Use this to force a fresh load on the next request.
   */
  clearCache(): void {
    this.cachedWorldData.set(null);
    this.error.set(null);
    this.loadPromise = null;
  }

  /**
   * Fetches world topology data from the server and converts it to GeoJSON format.
   *
   * @private
   * @returns Promise resolving to processed WorldData or null on error
   */
  private async fetchAndProcessWorldData(): Promise<WorldData | null> {
    try {
      this.loading.set(true);
      this.error.set(null);

      const rawData = await this.fetchWorldTopology();
      const processedData = this.convertToGeoJSON(rawData);

      this.cachedWorldData.set(processedData);
      return processedData;
    } catch (err) {
      this.handleLoadError(err);
      return null;
    } finally {
      this.loading.set(false);
      this.loadPromise = null;
    }
  }

  /**
   * Fetches the raw TopoJSON data from the assets folder.
   *
   * @private
   * @returns Promise resolving to the raw topology data
   * @throws Error if the fetch fails or returns a non-OK status
   */
  private async fetchWorldTopology(): Promise<Topology<Objects>> {
    const response = await fetch(this.worldAtlasUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch world data: ${response.statusText}`);
    }
    return response.json() as Promise<Topology<Objects>>;
  }

  /**
   * Converts TopoJSON topology data to GeoJSON feature collection.
   *
   * @private
   * @param topology - The raw TopoJSON data
   * @returns WorldData containing GeoJSON features
   */
  private convertToGeoJSON(topology: Topology<Objects>): WorldData {
    const countries = feature(topology, topology.objects['countries']) as unknown as WorldData;
    console.log('Converted world data:', {
      type: countries.type,
      featureCount: countries.features.length,
      sampleFeature: countries.features[0],
    });
    return countries;
  }

  /**
   * Handles errors during data loading by setting error state and logging.
   *
   * @private
   * @param err - The error that occurred during loading
   */
  private handleLoadError(err: unknown): void {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error loading world data';
    this.error.set(errorMessage);
    console.error('Error loading world data:', err);
  }
}
