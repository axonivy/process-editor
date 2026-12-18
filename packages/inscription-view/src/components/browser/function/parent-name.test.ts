import type { Function as IvyFunction } from '@axonivy/process-editor-inscription-protocol';
import type { BrowserNode, DataTableFeatures } from '@axonivy/ui-components';
import type { Row } from '@tanstack/react-table';
import { expect, test } from 'vitest';
import { getParentNames } from './parent-name';

const makeFunction = (name: string, isField: boolean, params: Array<{ name: string; type: string }> = []): IvyFunction =>
  ({ name, isField, params, returnType: { functions: [], packageName: 'mockPackage', simpleName: 'mockSimpleName' } }) as IvyFunction;

const makeRow = (func: IvyFunction, parents: Row<DataTableFeatures, BrowserNode>[] = []): Row<DataTableFeatures, BrowserNode> =>
  ({
    original: { value: '', info: '', children: [], data: func },
    getParentRows: () => parents
  }) as unknown as Row<DataTableFeatures, BrowserNode>;

const parentRows = [
  makeRow(
    makeFunction('getBusinessDuration', false, [
      { name: 'param2', type: 'java.time.DateTime' },
      { name: 'param3', type: 'java.time.DateTime' }
    ])
  ),
  makeRow(makeFunction('get', false, [{ name: 'param1', type: 'java.lang.String' }]))
];
const currentRow = makeRow(makeFunction('ivy.cal', true), parentRows);

test('getParentNames from a browser row', () => {
  expect(getParentNames(currentRow)).toEqual(['ivy.cal', 'get(String)', 'getBusinessDuration(DateTime, DateTime)']);
});
