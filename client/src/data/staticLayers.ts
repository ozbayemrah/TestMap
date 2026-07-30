import type { FeatureCollection } from '../types';
import { crisisArrowLayers, crisisPointLayers, crisisPolygonLayers } from './static/crisis';
import { infrastructureLineLayers, infrastructurePointLayers } from './static/infrastructure';
import { securityPointLayers } from './static/securityPoints';

/**
 * All 19 static layers assembled into a single record keyed by layer id.
 * Live layers (flights, ships, satellites, cyber, disruptions, jamming) are
 * produced at runtime by useLiveData / the Express API.
 */
export const STATIC_LAYER_DATA: Record<string, FeatureCollection> = {
  ...securityPointLayers,
  ...infrastructurePointLayers,
  ...infrastructureLineLayers,
  ...crisisPointLayers,
  ...crisisPolygonLayers,
  ...crisisArrowLayers,
};
