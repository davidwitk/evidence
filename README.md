# Evidence Playground Project

BI instance for serving data from playground projects.

The Evidence core-components dependency is pinned and patched to preserve selected
calendar dates across time zones. When upgrading it, check whether the upstream fix
is available and update or remove the patch. Run `npm run test:date-input` to
verify date selections.

The DuckDB connector is pinned and patched to stream source results without
retaining earlier chunks in memory. This also applies to the MotherDuck source.
The source also uses 100,000-row Parquet batches to limit peak memory during
conversion. When upgrading, check for an upstream fix and update or remove the
patch. Run `npm run test:duckdb-streaming` to verify extraction.
