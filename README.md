# AirQaz

A mobile-first Next.js 15 web app for Kazakhstan. The default `live` provider reads public PM2.5 measurements for 19 selected monitoring locations and regional 48-hour CAMS forecasts. No credentials or Postgres setup are required in this mode. Use the free feeds for non-commercial projects subject to the source terms below. No measurements are packaged in this repository.

## Run locally

Use Node 24 and pnpm 11 (the exact package manager version is pinned in `package.json`). The first build needs network access to fetch Inter through `next/font/google`. Next then serves the font locally. The map requests OpenStreetMap raster tiles from the browser.

```sh
cp .env.example .env
pnpm install --frozen-lockfile
pnpm dev
```

Open [localhost:3000](http://localhost:3000) for Kazakh. Explicit routes start with `/kk`, `/ru` or `/en`. The language cookie controls subsequent visits to `/`. The theme follows the operating system until the toggle records a preference in local storage. Use [the glyph page](http://localhost:3000/dev/glyphs) during development to check the four font weights. It returns 404 in production.

| Path after locale | Page                                                                                |
| ----------------- | ----------------------------------------------------------------------------------- |
| `/`               | Overview, first available station of the selected city and 08:00 local tomorrow     |
| `/forecast`       | Station map, forecast, group guidance and, where available, uncertainty and drivers |
| `/history`        | Station observations, heatmap, daily summaries and CSV                              |
| `/methodology`    | Planned modeling approach, evaluation and EPA scale                                 |
| `/about`          | Sources, licenses, privacy and contact                                              |

Change `APP_NAME` in `config/site.ts` to rename the interface. The name is passed into messages as a parameter. Copy lives in `messages/{kk,ru,en}.json`. Review the `REVIEW_KK` marker on the methodology page with a Kazakh speaker before public release. The three winter-smog statistics stay hidden until each corresponding entry in `config/sources.ts` has both a value and a source URL. Source and license placeholders are in the About messages.

## Environment

| Variable                                                   | Meaning                                                                                                                                                                                                                                                           |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DATA_PROVIDER`                                            | `live` (default), `db` or `mock`. For older installs, replace `DATA_PROVIDER=mock` with `DATA_PROVIDER=live` in the environment. Rebuild when switching because pages with the banner are prerendered. A mode mismatch between the API and the page fails closed. |
| `DATABASE_URL`                                             | Server-only Postgres URL. Use the provider's TLS connection string for hosted databases.                                                                                                                                                                          |
| `ASTANA_TIMEZONE`, `ALMATY_TIMEZONE`, `KARAGANDA_TIMEZONE` | IANA zone for public feeds, simulation and initial seed. Existing database rows take priority in database mode.                                                                                                                                                   |
| `NEXT_PUBLIC_SITE_URL`                                     | Absolute origin without a trailing slash for canonical URLs, hreflang, OpenGraph and sitemap.                                                                                                                                                                     |
| `NEXT_PUBLIC_TILE_URL`                                     | Optional OSM raster template with `{z}/{x}/{y}`. Defaults to https://tile.openstreetmap.org/{z}/{x}/{y}.png. Check usage terms and adjust attribution when changing suppliers.                                                                                    |
| `NEXT_PUBLIC_CONTACT_EMAIL`                                | Public contact address. Until set, the footer points to the About placeholder.                                                                                                                                                                                    |
| `NEXT_PUBLIC_GITHUB_URL`                                   | Public repository URL. Until set, the footer points to the About placeholder.                                                                                                                                                                                     |

Use a current IANA database. [IANA 2024a](https://www.iana.org/time-zones/releases/2024a) updated Kazakhstan’s transition on 1 March 2024. The [Astana identifier](https://time.is/Astana) remains `Asia/Almaty`. The application uses UTC instants in storage and on the wire. It formats local dates from `cities.timezone` with `Intl`. A regression test covers the repeated local hour. No fixed offset is assumed.

## Live measurements, archive and forecasts

The server fetches public data at request time and caches responses for about ten minutes. No scheduled import, user key or client-side vendor request is necessary. Connections must permit HTTPS to the domains below. Provider choice is explicit. The app never fills a gap with synthetic, AQI-reconstructed or forecast values. Only explicit `DATA_PROVIDER=mock` enables the deterministic fixture and visible warning. Use the same provider at build time and runtime.

| Area                 | Data path                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Astana               | [Tabigat](https://tabigat.gov.kz/), Kazhydromet monitoring posts on WFS layer `gis:layer_48572`. See the [field definitions](https://tabigat.gov.kz/api/v1/gis/main/open-api-layers/85a41068-0bd1-427d-8958-86b44a696eba/attrs). `attr_48575` is the post ID, `attr_48574` the timestamp and `attr_48577` PM2.5 in mg/m³. Multiply by 1000 to get µg/m³. Internal ID = 1000000 + post ID.                                                                                                                               |
| Astana history       | [AirData.kz, Open Air Quality Dataset for Kazakhstan](https://github.com/qazybekb/AirDatakz-OpenData), Global Shapers Almaty Hub, [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). This daily-updated archive can lag behind the map. Only exact KGMT conversions in `value_ugm3` are used. Hourly history is keyed by post ID. Some post coordinates differ between this archive and Tabigat and some periods or channels (including ID 8) have gaps. Do not infer continuous coverage at one address. |
| Almaty and Karaganda | [AirGradient Map API](https://www.airgradient.com/air-quality-api), contributors Almaty Air Initiative (10 locations) and Arai (4 locations), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Map API IDs are used unchanged. Current PM2.5 comes from the area endpoint, hourly means from each location's history endpoint with bucket size `1h`.                                                                                                                                                    |
| Forecast             | [Open-Meteo](https://open-meteo.com/en/docs/air-quality-api) and Copernicus Atmosphere Monitoring Service (CAMS) Global. The free endpoint has [non-commercial use terms and rate limits](https://open-meteo.com/en/terms). Queries are batched by city with each selected station's coordinates. The grid is about 45 km and several stations can share a forecast. No street-level accuracy or measured local performance is implied.                                                                                 |

See `config/networks.ts` for the selected locations and localized names. The map shows the latest eligible observation (up to six hours old) and a local timestamp. Missing, invalid, future or mislocated readings are omitted. Source outages result in empty states or an explicit error. The colored overlay estimates PM2.5 between available points, using inverse squared distance. Fewer than two readings produce no interpolation. The history table uses one solid shade per AQI category, numeric concentrations, an icon legend and hatching for missing hours. Current observations are never substituted for historical hourly averages.

Data adaptations include units, names, time display, AQI conversion, filtering and spatial interpolation. Retain each contributor's attribution and license on reuse. Confirm Tabigat redistribution terms and obtain appropriate provider permissions or replace the restricted feeds before commercial deployment. The application does not grant rights to third-party data.

## Postgres with your own station network

1. For local Postgres, keep the example URL and run the commands below. A hosted Neon or Supabase database can use the same migration and seed commands without Docker. Use a direct connection for migrations and an appropriate pooled connection for the deployed application.
2. Run `pnpm db:seed` on both new and existing installations to insert missing rows for Astana, Almaty and Karaganda. Existing rows and city IDs are preserved. It never creates synthetic observations, stations or predictions. Add verified station coordinates and names for each city. Add further cities by inserting a `cities` row with a unique lowercase slug, names, coordinates and IANA time zone, followed by its `stations` rows. No application changes are necessary for another city in the dashboard or history.
3. Ingest quality-controlled hourly rows into `observations` with `station_id`, UTC `ts`, nonnegative `pm25` in µg/m³ and a `quality_flag`. Optional fields are `pm10`, `temp`, `humidity` and `wind_speed`. The reader excludes flags `invalid` and `synthetic`. It ignores inactive stations. Keep demo fixtures out of production entirely.
4. Publish forecast runs and actual evaluation rows using the contract below. The web process only requires read access to the six tables. Keep ingestion credentials separate.
5. Set `DATA_PROVIDER=db`, restart development or rebuild production, and verify `demo: false` in the API and the absence of a demo banner. Missing rows produce explicit empty states. Database errors return 503 without falling back to fabricated values. Confirm data licensing, update source and contact details, verify regional terminology, and check model metrics before offering the service publicly.

```sh
docker compose up -d --wait
pnpm db:migrate
pnpm db:seed
```

Schema definitions are in `db/schema.ts`. Run `pnpm db:generate` after deliberate schema changes and review the generated SQL. Migrations live in `drizzle/`. The Docker service only binds to loopback. Its example credentials are for development.

## JSON API

Route handlers use Zod on query parameters and responses. Successful JSON has the shape `{ "demo": false, "data": ... }`, with `demo` set by the provider. Errors are `{ "error": "invalid_query" }` (400) or `{ "error": "unavailable" }` (503). The cache revalidates after about 600 seconds. Consumers should display the demo status and check timestamps even on cached responses.

| GET request                                                                      | Data                                                                    |
| -------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `/api/cities`                                                                    | Cities with localized names, coordinates and time zones                 |
| `/api/stations?city=astana`                                                      | Active stations with `latest` and `aqi`, each nullable                  |
| `/api/forecast?station=1000014`                                                  | One forecast object or null                                             |
| `/api/forecast/grid?city=astana&h=24`                                            | Per-station estimates at one integer horizon from 0 to 48               |
| `/api/history?station=1000014&from=2026-01-01T00:00:00Z&to=2026-01-02T00:00:00Z` | Ascending observations in an inclusive UTC interval of at most 366 days |
| `/api/metrics`                                                                   | Latest evaluation cohort by horizon, or an empty array                  |

## Forecast JSON contract

Live API clients receive `{station_id, model_version: "cams-global", retrieved_at, hours: [{target_ts, horizon_h, pm25}, ...]}`. The 49 consecutive UTC targets start at the hour of retrieval. `retrieved_at` records our fetch, not CAMS model issuance. The grid returns the corresponding point with station ID, model version and retrieval time. A zero-hour CAMS forecast is still modeled. For “Now” the UI exclusively uses `/api/stations`. CAMS does not supply station-level p10/p90, model drivers or local evaluation scores. The UI omits these fields and their displays. Suggested ventilation uses the lowest future hourly projection in the next 24 hours.

### Database and mock quantile forecasts

The [complete JSON fixture and field mapping](ml/README.md) are validated by a unit test against [the Zod definitions](lib/contracts/index.ts). A batch has two arrays, `forecasts` and `model_metrics`. The API returns an individual forecast inside `data`. Each forecast contains the following fields.

| Field                                      | Contract                                                                                                                                |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `station_id`, `issued_at`, `model_version` | Positive station ID, UTC ISO timestamp ending in Z, nonempty version                                                                    |
| `hours`                                    | Exactly 49 ordered objects with `horizon_h` 0…48, `target_ts` equal to issuance plus that many hours and `0 ≤ p10 ≤ p50 ≤ p90` in µg/m³ |
| `drivers`                                  | Unique `driver_key` values from `low_wind`, `wind`, `inversion`, `heating` with `direction` up or down and `strength` between 0 and 1   |
| Each `model_metrics` item                  | `model_version`, `horizon_h`, `mae`, `rmse`, `mae_persistence`, nullable `event_f1` and UTC `evaluated_at`                              |

The deterministic mock provides nine stations per city (27 total) and a rolling 336 hours of history per station. It uses local winter diurnal cycles, calm spells and seeded station variation. It publishes no skill scores. The dashboard uses latest observations at Now, and median forecasts at future horizons. IDW uses inverse squared distance and conveys an estimate between stations. The ventilation recommendation picks the lowest future hourly median within 24 hours. Values over AQI 100 trigger a caution. Stale forecasts older than six hours do not produce a ventilation recommendation. The history picker starts at 14 calendar dates. Repeated hours share one averaged heatmap cell while CSV keeps original instants. The comparison uses the last seven complete calendar dates and corresponding dates a year earlier when all days are represented.

## City selection and map limits

Choose a city on the landing, forecast or history page. The `city` query parameter follows the selection between pages. The default is Astana. Try `/ru/forecast?city=almaty&station=19451755&h=24` in live mode. Try `/ru/forecast?city=almaty&station=101&h=24` or `/kk/forecast?city=karaganda&station=201&h=12` in demo mode. The mock station IDs are 1–9, 101–109 and 201–209. City names and time zones for the demo and seed live in `config/cities.ts`. In database mode the running application uses city and station rows directly.

The heat layer uses a circular extent in Web Mercator with an opacity fade at the edge. The initial map and minimum zoom fit the selected city’s whole circular monitoring area in the space between the controls and the timeline. Zooming in permits panning within that area. This is a station-based extent, not an administrative boundary. A second limit respects Kazakhstan’s outline. An opaque layer hides areas outside the country, including portions of the heat layer beyond the boundary. World copies and map pitch are disabled. The bundled outline uses the exterior rings of KAZ from [Natural Earth, 1:10m Admin 0 Countries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_10m_admin_0_countries.geojson), rounded to five decimal places. This generalized public-domain cartographic outline is intended for navigation, with approximate alignment at high zoom.

## Verification

```sh
pnpm check
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
pnpm start
```

`pnpm check` runs ESLint, strict TypeScript and Vitest. `pnpm format` runs Prettier. Playwright starts the production build on loopback port 3100. The default live tests require reachable external sources. For deterministic regression tests, run `DATA_PROVIDER=mock pnpm build` followed by `DATA_PROVIDER=mock pnpm test:e2e`, then rebuild in live mode. Use `TEST_URL` to target an existing build or `CHROMIUM_PATH` to supply a Chromium executable. Use `TEST_DB=true` with `DATABASE_URL` exported for a migrated **disposable** Postgres instance to enable the transactional integration test. The test rolls back its inserts. Run Lighthouse in mobile mode against the production `/kk` page. Performance depends on device, network, location and server latency.

## Deploy on Vercel

1. Import the project directory as a Next.js project. Use Node 24 and the committed pnpm lockfile. Enable Corepack with `ENABLE_EXPERIMENTAL_COREPACK=1` if needed for the pinned pnpm version. Check [Vercel package managers](https://vercel.com/docs/package-managers).
2. Add the environment variables for each target environment. Keep secrets out of `NEXT_PUBLIC_*`. Set the public origin to your actual domain. Set `DATA_PROVIDER=live` for the public network. A separate database is optional.
3. Run migrations separately before the first database deployment. Use `pnpm build` as the build command. Deploy, then check the locale redirects, sitemap, OpenGraph image, station timestamps and demo state. Redeploy after changing public environment variables or provider mode.
4. Verify [OSM tile usage terms](https://operations.osmfoundation.org/policies/tiles/) before inviting traffic. Use a suitable OSM-based provider or self-hosted tiles when necessary. The dashboard needs WebGL 2 for the map and exposes its station selector independently of tile availability.

## Interpretation

PM2.5 is truncated to a tenth, converted with the [2024 US EPA breakpoints](https://document.airnow.gov/technical-assistance-document-for-the-reporting-of-daily-air-quailty.pdf) and capped at AQI 500 for display. Hourly conversions are indicative. Official daily AQI, NowCast and Kazhydromet indices follow different methods. Guidance is general. See [AirNow particle guidance](https://www.airnow.gov/sites/default/files/2023-03/air-quality-guide-for-particle-pollution_0.pdf), [school activity guidance](https://document.airnow.gov/air-quality-and-outdoor-guidance-for-schools.pdf) and [EPA particle exposure guidance](https://www.epa.gov/wildfires/protect-yourself-wildfire-smoke-and-ash).
