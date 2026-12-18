import type { RoleMeta } from '@axonivy/process-editor-inscription-protocol';
import type { BrowserNode, DataTableFeatures } from '@axonivy/ui-components';
import type { Table } from '@tanstack/react-table';
import { describe, expect, test } from 'vitest';
import { isValidRowSelected, newNameExists, newNameIsValid } from './validate-role';

const node = (value: string): BrowserNode => ({ value, info: '', children: [] });
const role = (id: string): RoleMeta => ({ id, children: [], label: id });

const testTable = (rows: BrowserNode[], selectedRow?: BrowserNode): Table<DataTableFeatures, BrowserNode> =>
  ({
    getRowModel: () => ({ flatRows: rows.map(original => ({ original })) }),
    getSelectedRowModel: () => ({ flatRows: selectedRow ? [{ original: selectedRow }] : [] })
  }) as unknown as Table<DataTableFeatures, BrowserNode>;

describe('newNameExists', () => {
  test('return true if the new role name exists in the table', () => {
    expect(newNameExists(testTable([node('role1')]), 'role1')).toBe(true);
  });

  test('return false if the new role name does not exist in the table', () => {
    expect(newNameExists(testTable([node('role2')]), 'role1')).toBe(false);
  });
});

describe('newNameIsValid', () => {
  test('return false if the new role name is empty', () => {
    expect(newNameIsValid(testTable([node('role1')]), '')).toBe(false);
  });

  test('return false if the new role name already exists', () => {
    expect(newNameIsValid(testTable([node('role1')]), 'role1')).toBe(false);
  });

  test('return false if the new role name only has whitespaces', () => {
    expect(newNameIsValid(testTable([]), '   ')).toBe(false);
  });

  test('return true if the new role name is unique and non-empty', () => {
    expect(newNameIsValid(testTable([node('role1')]), 'role2')).toBe(true);
  });
});

describe('isValidRowSelected', () => {
  test('return false if no row is selected', () => {
    expect(isValidRowSelected(testTable([node('role1')]), [])).toBe(false);
  });

  test('return false if the selected row is in the task roles list', () => {
    expect(isValidRowSelected(testTable([node('role1')], node('role1')), [role('role1')])).toBe(false);
  });

  test('return true if the selected row is not in the task roles list', () => {
    expect(isValidRowSelected(testTable([node('role2')], node('role1')), [role('role3')])).toBe(true);
  });
});
