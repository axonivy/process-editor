import type { Function } from '@axonivy/process-editor-inscription-protocol';
import type { BrowserNode } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';

export const functionTreeData = (functions: Function[], noType: string, sortCurrent = false): BrowserNode<Function>[] => {
  const entries = sortCurrent
    ? [...functions].sort((left, right) => left.name.localeCompare(right.name, undefined, { numeric: true, sensitivity: 'base' }))
    : functions;
  return entries.map(func => ({
    value: `${func.name.split('.').pop()}${func.isField === false ? `(${func.params.map(param => param.type.split('.').pop()).join(', ')})` : ''}`,
    info: func.returnType ? func.returnType.simpleName : noType,
    icon: func.isField ? IvyIcons.FolderOpen : IvyIcons.Function,
    data: func,
    children: functionTreeData(func.returnType?.functions ?? [], noType, true),
    isLoaded: true
  }));
};
