# 数据目录 • Data catalogue

Global, offline, generalized. No live observations. Third-party data retain their own terms. The application includes the transformed rasters and lookup tables in src/earth-data.js. No remote download is needed to build or run. All grids are north first, longitude −180° to +180°, north latitude positive, x increasing eastward. Administrative outlines do not imply an endorsement. Disputed areas and claim/control lines are incomplete, can overlap and may differ from current control. Enabling boundaries initially enables both dispute layers. All can be switched independently. Consult primary sources for any substantive interpretation. Dates of Natural Earth files below are archive member dates, not observation dates.

### Natural Earth · public domain

Made with Natural Earth. Tom Patterson, Nathaniel Vaughn Kelso and contributors. [Terms](https://www.naturalearthdata.com/about/terms-of-use/). Download base [naturalearth.s3.amazonaws.com](https://naturalearth.s3.amazonaws.com/), append the listed path and .zip. File IDs are case-sensitive. The cartographic background is shaded relief, not satellite photography. The 1:50m base was resampled to 4320 × 2160 (5 arc minutes) and JPEG-encoded, with contrast and hue adjustments during display. Line, area and point features are binary rasterizations (10′ cells). Point and line widths may span multiple cells for legibility. Tiny islands, borders and narrow features can be absent, merged or offset relative to coastlines. Cities retain point coordinates to 0.001° with collision filtering by population rank. No current population estimate is implied by the order of city markers.

| 图层 / layer | archive | file year, version |
|---|---|---|
| Background | 50m_raster/NE2_50M_SR_W | 2010 |
| border and coast | 110m_cultural/ne_110m_admin_0_countries | 2022, 5.1.1 |
| city, cap | 50m_cultural/ne_50m_populated_places | 2022, 5.1.2 |
| l0 Rivers | 50m_physical/ne_50m_rivers_lake_centerlines | 2021, 5.0.0 |
| l1 Lakes | 50m_physical/ne_50m_lakes | 2021, 5.0.0 |
| l2 Ports | 10m_cultural/ne_10m_ports | 2021, 5.0.0 |
| l3 Airports | 10m_cultural/ne_10m_airports | 2021, 5.0.0 |
| l4 Roads | 10m_cultural/ne_10m_roads | 2021, 5.0.0 |
| l5 Railways | 10m_cultural/ne_10m_railroads | 2017, 4.1.0 |
| l6 Built-up areas | 10m_cultural/ne_10m_urban_areas | 2017, 4.1.0 |
| l7 Disputed polygons | 10m_cultural/ne_10m_admin_0_disputed_areas | 2022, 5.1.1 |
| l8 Claims / control | 10m_cultural/ne_10m_admin_0_boundary_lines_disputed_areas | 2022, 5.1.0 |

### NOAA ETOPO1

Amante, C. & B. W. Eakins (2009), ETOPO1 1 Arc-Minute Global Relief Model, NOAA, [doi:10.7289/V5C8276M](https://doi.org/10.7289/V5C8276M). US federal government public data. [Ice-surface grid](https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO1/data/ice_surface/grid_registered/netcdf/ETOPO1_Ice_g_gmt4.grd.gz). North and east duplicate endpoints omitted before reduction in original ascending latitude order. Arithmetic averages of 10 × 10 samples rounded to 5 m, encoded as RGB where z = 5(256R + G − 3000) m. Effective base cells about 18.5 km at the equator. Sign separates topographic and bathymetric layers and may differ from the coastlines. Peaks are strongly smoothed. No local survey precision.


## Derived layers and mathematics • 教学推导

- grid, eq, mer and tropics are calculated geodetic lines. Graticule spacing 15°, 5° or 2°. Tropics and polar circles use ±23.44° and ±66.56°.
- land and sea display z for z ≥ 0 or −z for z < 0. Low land selects mapped cells between 0 and 100 m. Local east–west relief is the absolute difference from the western cell, in metres.
- Heat is an illustrative zonal model in °C, 28 − 58 sin²φ − 0.0065 max(z, 0). The latitude term is synthetic. No advection, currents, seasons, inversions or land/ocean lag. Climate belts group absolute latitude into tropical, middle and polar zones at 23.44° and 66.56°. Numeric legend positions 12°, 45° and 78° are representative latitudes.
- June solstice daylight equals (24/π) acos(clamp(−tan φ tan 23.44°, −1, 1)) hours, ignoring refraction and terrain. Cyclone latitude highlights submerged cells at 5–30° absolute latitude. This is only a latitude exercise, without temperature, wind shear or event history. It cannot diagnose risk, flooding or safety.
- 距离与方位使用球面最短弧。Simple polygons only. Haversine and initial bearing on a sphere of mean radius 6371.0088 km, not ellipsoidal geodesics. Polygon area uses the absolute sum of signed triangle solid angles times R². Use non-self-intersecting smaller-than-hemisphere polygons without antipodal legs. Drawn paths join projected vertices with straight segments. Scale bar measures the centre parallel. In 2D east–west local scale is sec φ, north–south is 1 for plate carrée, sec φ for Mercator, cos φ for Lambert cylindrical equal-area. Their ratio measures directional shape distortion and product measures area distortion. Mercator clips at ±85.0511°.

Run node tests/earth.cjs for geometry and data checks. Run python tests/earth_browser.py with Playwright and Chromium for offline rendering, high-zoom detail replacement, tile eviction after panning and per-switch pixel checks. A changed pixel count is a smoke test, not a validation of geographic truth or a hardware performance test.
