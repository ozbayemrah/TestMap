import {
  Cartesian3,
  Color,
  Credit,
  ImageryLayer,
  Ion,
  SceneMode,
  UrlTemplateImageryProvider,
  Viewer,
} from 'cesium';
import {
  DARK_BASEMAP_CREDIT,
  DARK_BASEMAP_SUBDOMAINS,
  DARK_BASEMAP_URL,
  HOME_VIEW,
  LIGHT_BASEMAP_URL,
  THEME_SCENE_COLORS,
} from '../utils/constants';
import type { ThemeName } from '../store/themeStore';

const ionToken = (import.meta.env.VITE_CESIUM_ION_TOKEN as string | undefined) ?? '';
if (ionToken) {
  Ion.defaultAccessToken = ionToken;
}

function basemapFor(theme: ThemeName): UrlTemplateImageryProvider {
  return new UrlTemplateImageryProvider({
    url: theme === 'light' ? LIGHT_BASEMAP_URL : DARK_BASEMAP_URL,
    subdomains: DARK_BASEMAP_SUBDOMAINS,
    credit: new Credit(DARK_BASEMAP_CREDIT),
    maximumLevel: 18,
  });
}

/** Globe, space and sky colours for a theme (no tile reload). */
function applySceneColors(viewer: Viewer, theme: ThemeName): void {
  const { scene } = viewer;
  const colors = THEME_SCENE_COLORS[theme];
  const isDark = theme === 'dark';

  scene.globe.baseColor = Color.fromCssColorString(colors.globe);
  scene.backgroundColor = Color.fromCssColorString(colors.space);
  // The star box would otherwise paint black space behind an ivory UI.
  if (scene.skyBox) scene.skyBox.show = isDark;
  if (scene.sun) scene.sun.show = isDark;
  if (scene.moon) scene.moon.show = isDark;
}

/** Swaps the basemap tiles and scene colours when the app theme changes. */
export function applyTheme(viewer: Viewer, theme: ThemeName): void {
  applySceneColors(viewer, theme);

  // Replace the bottom-most imagery layer (the basemap) in place.
  const layers = viewer.scene.imageryLayers;
  const current = layers.length > 0 ? layers.get(0) : undefined;
  layers.add(new ImageryLayer(basemapFor(theme)), 0);
  if (current) layers.remove(current, true);
}

/**
 * Creates the Cesium Viewer with a key-free basemap and all default chrome
 * disabled (we provide our own HUD controls).
 */
export function createViewer(container: HTMLDivElement, theme: ThemeName = 'dark'): Viewer {
  const viewer = new Viewer(container, {
    baseLayer: new ImageryLayer(basemapFor(theme)),
    baseLayerPicker: false,
    geocoder: false,
    homeButton: false,
    sceneModePicker: false,
    navigationHelpButton: false,
    animation: false,
    timeline: false,
    fullscreenButton: false,
    selectionIndicator: false,
    infoBox: false,
    requestRenderMode: false,
    shouldAnimate: true,
  });

  const { scene } = viewer;
  scene.globe.enableLighting = false;
  scene.globe.showGroundAtmosphere = false;
  scene.globe.maximumScreenSpaceError = 2;
  // The basemap already matches the theme, so only the colours need applying.
  applySceneColors(viewer, theme);
  if (scene.skyAtmosphere) {
    scene.skyAtmosphere.brightnessShift = -0.2;
  }
  if (scene.fog) {
    scene.fog.enabled = false;
  }

  resetView(viewer, false);
  return viewer;
}

export function resetView(viewer: Viewer, animate = true): void {
  const destination = Cartesian3.fromDegrees(HOME_VIEW.lon, HOME_VIEW.lat, HOME_VIEW.height);
  if (animate) {
    viewer.camera.flyTo({ destination, duration: 1.4 });
  } else {
    viewer.camera.setView({ destination });
  }
}

/** Flies the camera to a location found via search. */
export function flyToLocation(viewer: Viewer, lon: number, lat: number, height = 300_000): void {
  viewer.camera.flyTo({
    destination: Cartesian3.fromDegrees(lon, lat, height),
    duration: 2.0,
  });
}

export function setSceneMode(viewer: Viewer, mode: '2D' | '3D'): void {
  const current = viewer.scene.mode;
  if (mode === '2D' && current !== SceneMode.SCENE2D) {
    viewer.scene.morphTo2D(1.0);
  } else if (mode === '3D' && current !== SceneMode.SCENE3D) {
    viewer.scene.morphTo3D(1.0);
  }
}

export function zoomBy(viewer: Viewer, factor: number): void {
  const height = viewer.camera.positionCartographic.height;
  const amount = height * factor;
  if (factor > 0) {
    viewer.camera.zoomIn(amount);
  } else {
    viewer.camera.zoomOut(-amount);
  }
}
