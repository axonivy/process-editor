import type { Function as IvyFunction } from '@axonivy/process-editor-inscription-protocol';
import { expect, test } from 'vitest';
import { functionTreeData } from './function-tree-data';

const makeFunction = (name: string, functions: IvyFunction[] = []): IvyFunction =>
  ({
    name,
    isField: true,
    params: [],
    returnType: { functions, packageName: 'example', simpleName: 'String' }
  }) as IvyFunction;

test('maps function metadata to sorted child browser nodes', () => {
  const [root] = functionTreeData([makeFunction('example.root', [makeFunction('example.zeta'), makeFunction('example.alpha')])], 'No type');

  expect(root).toMatchObject({
    value: 'root',
    info: 'String',
    children: [{ value: 'alpha' }, { value: 'zeta' }]
  });
});
