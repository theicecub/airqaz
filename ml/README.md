# Forecast exchange contract

The future Python job owns writes. The web application reads Postgres. There is no ingestion endpoint, trainer or scheduled model in this repository. The normative runtime validator is `batch` in [lib/contracts/index.ts](../lib/contracts/index.ts). The batch is a strict JSON object with exactly two required arrays, `forecasts` and `model_metrics`. Either may be empty. Skip evaluation rows until there is a genuine evaluation.

## A complete valid fixture

The values below are synthetic examples for contract testing only. Do not insert this fixture into a live database.

```json
{
  "forecasts": [
    {
      "station_id": 1,
      "issued_at": "2026-01-01T00:00:00.000Z",
      "model_version": "fixture-v1",
      "hours": [
        {
          "horizon_h": 0,
          "target_ts": "2026-01-01T00:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 1,
          "target_ts": "2026-01-01T01:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 2,
          "target_ts": "2026-01-01T02:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 3,
          "target_ts": "2026-01-01T03:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 4,
          "target_ts": "2026-01-01T04:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 5,
          "target_ts": "2026-01-01T05:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 6,
          "target_ts": "2026-01-01T06:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 7,
          "target_ts": "2026-01-01T07:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 8,
          "target_ts": "2026-01-01T08:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 9,
          "target_ts": "2026-01-01T09:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 10,
          "target_ts": "2026-01-01T10:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 11,
          "target_ts": "2026-01-01T11:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 12,
          "target_ts": "2026-01-01T12:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 13,
          "target_ts": "2026-01-01T13:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 14,
          "target_ts": "2026-01-01T14:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 15,
          "target_ts": "2026-01-01T15:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 16,
          "target_ts": "2026-01-01T16:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 17,
          "target_ts": "2026-01-01T17:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 18,
          "target_ts": "2026-01-01T18:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 19,
          "target_ts": "2026-01-01T19:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 20,
          "target_ts": "2026-01-01T20:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 21,
          "target_ts": "2026-01-01T21:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 22,
          "target_ts": "2026-01-01T22:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 23,
          "target_ts": "2026-01-01T23:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 24,
          "target_ts": "2026-01-02T00:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 25,
          "target_ts": "2026-01-02T01:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 26,
          "target_ts": "2026-01-02T02:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 27,
          "target_ts": "2026-01-02T03:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 28,
          "target_ts": "2026-01-02T04:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 29,
          "target_ts": "2026-01-02T05:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 30,
          "target_ts": "2026-01-02T06:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 31,
          "target_ts": "2026-01-02T07:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 32,
          "target_ts": "2026-01-02T08:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 33,
          "target_ts": "2026-01-02T09:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 34,
          "target_ts": "2026-01-02T10:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 35,
          "target_ts": "2026-01-02T11:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 36,
          "target_ts": "2026-01-02T12:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 37,
          "target_ts": "2026-01-02T13:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 38,
          "target_ts": "2026-01-02T14:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 39,
          "target_ts": "2026-01-02T15:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 40,
          "target_ts": "2026-01-02T16:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 41,
          "target_ts": "2026-01-02T17:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 42,
          "target_ts": "2026-01-02T18:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 43,
          "target_ts": "2026-01-02T19:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 44,
          "target_ts": "2026-01-02T20:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 45,
          "target_ts": "2026-01-02T21:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 46,
          "target_ts": "2026-01-02T22:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 47,
          "target_ts": "2026-01-02T23:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        },
        {
          "horizon_h": 48,
          "target_ts": "2026-01-03T00:00:00.000Z",
          "p10": 10,
          "p50": 16,
          "p90": 25
        }
      ],
      "drivers": [
        { "driver_key": "low_wind", "direction": "up", "strength": 0.72 },
        { "driver_key": "heating", "direction": "up", "strength": 0.48 }
      ]
    }
  ],
  "model_metrics": [
    {
      "model_version": "fixture-v1",
      "horizon_h": 24,
      "mae": 6.1,
      "rmse": 8.4,
      "mae_persistence": 7.6,
      "event_f1": 0.71,
      "evaluated_at": "2026-02-01T00:00:00.000Z"
    }
  ]
}
```

## Field semantics and writes

- Use finite JSON numbers and ISO 8601 UTC timestamps with a trailing `Z`. Use millisecond precision or coarser. No local wall-clock timestamps, NaN, infinite values, or unknown fields. IDs are positive integers referencing existing stations. Versions are nonempty strings.
- A forecast is one station and one issuance. Exactly 49 ordered hourly points cover integer horizons 0 through 48 inclusive. `target_ts` equals `issued_at` plus `horizon_h` elapsed hours. Concentrations are PM2.5 in µg/m³ with `0 ≤ p10 ≤ p50 ≤ p90`. The quantiles are estimates of the 10th, 50th and 90th percentiles.
- Flatten each hour into `forecasts(station_id, issued_at, target_ts, horizon_h, p10, p50, p90, model_version)`, copying the parent station, issuance and version. The key is `(station_id, issued_at, horizon_h)`.
- Flatten `drivers` into `forecast_drivers(station_id, issued_at, driver_key, direction, strength)`. Use zero or one of each `low_wind`, `wind`, `inversion` and `heating` per run. Direction is `up` or `down`. Strength is a relative weight in [0, 1]. Supply an empty array when explanations are unavailable.
- Write each `model_metrics` object directly into the table of that name. Group an evaluation under one version and UTC evaluation timestamp. Its unique key adds the integer horizon in [0, 48]. MAE, RMSE and persistence MAE are nonnegative errors in µg/m³. Persistence repeats the last known observation. `event_f1` is required, in [0, 1] or null when undefined. The event threshold is PM2.5 ≥ 35.5 µg/m³ (AQI ≥ 101). Evaluate only on later held-out timestamps.
- Commit complete station runs and their drivers atomically. When retrying the same issuance, replace all 49 points and its driver set in one transaction. Publish the complete evaluation set in a transaction, too. Avoid mixed versions at the same station and issuance. For synchronized map snapshots issue all stations together. The reader uses the latest non-future issuance per station and the latest evaluation cohort.
