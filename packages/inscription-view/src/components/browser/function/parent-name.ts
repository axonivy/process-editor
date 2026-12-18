import type { Function } from '@axonivy/process-editor-inscription-protocol';
import type { BrowserNode, DataTableFeatures } from '@axonivy/ui-components';
import type { Row } from '@tanstack/react-table';

export const getParentNames = (row: Row<DataTableFeatures, BrowserNode>): string[] => {
  const functions = [row, ...[...row.getParentRows()].reverse()];
  return functions.flatMap(currentRow => {
    const func = currentRow.original.data as Function | undefined;
    if (!func) {
      return [];
    }
    return [
      func.isField
        ? func.name
        : `${func.name}(${func.params.map(param => param.type.split('.').pop()).join(', ')})`
    ];
  });
};
