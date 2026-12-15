import assert from 'node:assert/strict';
import test from 'node:test';
import { DuckDBConnection } from '@duckdb/node-api';
import runQuery from '@evidence-dev/duckdb';

test('streams DuckDB results across chunks and batches without retaining a reader', async () => {
  const original = DuckDBConnection.prototype.streamAndRead;
  DuckDBConnection.prototype.streamAndRead = () => {
    throw new Error('streamAndRead retains all previously read chunks');
  };

  try {
    const result = await runQuery(
      "select i, case when i = 1 then NULL else 'ok' end as value from range(5001) t(i)",
      { filename: ':memory:' },
      1000
    );
    assert.equal(result.expectedRowCount, 5001);
    assert.deepEqual(result.columnTypes.map((column) => column.name), ['i', 'value']);

    let count = 0;
    for await (const batch of result.rows()) {
      assert.ok(batch.length <= 1000);
      for (const row of batch) {
        assert.deepEqual(row, { i: count, value: count === 1 ? null : 'ok' });
        count++;
      }
    }
    assert.equal(count, 5001);
  } finally {
    DuckDBConnection.prototype.streamAndRead = original;
  }
});

test('streams an empty result with its column metadata', async () => {
  const result = await runQuery('select 1 as value where false', { filename: ':memory:' }, 10);
  assert.equal(result.expectedRowCount, 0);
  assert.deepEqual(result.columnTypes.map((column) => column.name), ['value']);
  const batches = [];
  for await (const batch of result.rows()) batches.push(batch);
  assert.deepEqual(batches, []);
});
