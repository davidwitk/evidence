import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { CalendarDate } from '@internationalized/date';
import { parse } from 'svelte/compiler';
import { dateToYYYYMMDD } from '../node_modules/@evidence-dev/core-components/dist/atoms/inputs/date-input/helpers.js';

const source = readFileSync(
  'node_modules/@evidence-dev/core-components/dist/atoms/inputs/date-input/DateInput.svelte',
  'utf8'
);
const handler = parse(source).instance.content.body.find(
  (node) => node.type === 'FunctionDeclaration' && node.id.name === 'onSelectedDateInputChange'
);
assert.ok(handler, 'Evidence date input handler must exist');

const selectDate = new Function(
  '$inputs',
  'name',
  'range',
  'getLocalTimeZone',
  'dateToYYYYMMDD',
  'selectedDateInput',
  `${source.slice(handler.start, handler.end)}; onSelectedDateInputChange(selectedDateInput);`
);

for (const zone of ['Europe/Paris', 'UTC', 'America/New_York', 'Asia/Tokyo']) {
  test(`date inputs preserve selected calendar dates in ${zone}`, () => {
    const inputs = {};
    const start = new CalendarDate(2026, 11, 4);
    const end = new CalendarDate(2026, 11, 15);
    const select = (range, value) =>
      selectDate(inputs, 'date', range, () => zone, dateToYYYYMMDD, value);

    select(true, { start, end });
    assert.deepEqual(inputs.date, { start: '2026-11-04', end: '2026-11-15' });

    select(false, end);
    assert.deepEqual(inputs.date, { value: '2026-11-15' });
  });
}
