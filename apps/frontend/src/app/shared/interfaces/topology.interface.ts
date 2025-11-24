import type { Feature, GeoJsonProperties, Geometry } from 'geojson';

/**
 * Represents the structure of TopoJSON topology data.
 * Contains topological relationships and transformations for geographic data.
 */
export interface Topology {
  /** Type identifier, typically 'Topology' */
  type: string;
  /** Named geometry objects within the topology */
  objects: TopologyObjects;
  /** Array of arc sequences defining geometry */
  arcs: number[][][];
  /** Optional bounding box [minX, minY, maxX, maxY] */
  bbox?: [number, number, number, number];
  /** Optional transformation for quantized coordinates */
  transform?: TopologyTransform;
}

/**
 * Collection of named topology objects.
 */
export interface TopologyObjects {
  /** Country boundaries object */
  countries: TopologyObject;
  /** Land mass object */
  land?: TopologyObject;
  /** Additional named objects */
  [key: string]: TopologyObject | undefined;
}

/**
 * Individual topology object containing geometry information.
 */
export interface TopologyObject {
  /** Type of geometry object */
  type: string;
  /** Array of geometry features */
  geometries?: TopologyGeometry[];
  /** Optional bounding box */
  bbox?: [number, number, number, number];
}

/**
 * Geometry definition within a topology object.
 */
export interface TopologyGeometry {
  /** Type of geometry (Point, LineString, Polygon, etc.) */
  type: string;
  /** Arc references or coordinates */
  arcs?: number[][] | number[][][];
  /** Properties associated with this geometry */
  properties?: GeoJsonProperties;
  /** Unique identifier */
  id?: string | number;
}

/**
 * Transformation parameters for quantized coordinates.
 */
export interface TopologyTransform {
  /** Scale factors [x, y] */
  scale: [number, number];
  /** Translation offsets [x, y] */
  translate: [number, number];
}

/**
 * Processed world geography data with country features.
 * Result of converting TopoJSON to GeoJSON format.
 */
export interface WorldData {
  /** Type identifier, typically 'FeatureCollection' */
  type: string;
  /** Array of country boundary features */
  features: Feature<Geometry, GeoJsonProperties>[];
}
