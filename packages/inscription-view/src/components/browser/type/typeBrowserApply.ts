import type { DataclassType, JavaType } from '@axonivy/process-editor-inscription-protocol';
import type { BrowserNode } from '@axonivy/ui-components';
import { getCursorValue } from './cursor-value';

export const typeBrowserApply = (
  node: BrowserNode | undefined,
  ivyTypes: JavaType[],
  typeAsList: boolean,
  inCodeBlock: boolean
) => {
  if (!node) {
    return { value: '' };
  }
  const data = node.data as DataclassType | undefined;
  if (!data) {
    return { value: '' };
  }
  const isIvyType = ivyTypes.some(javaType => javaType.fullQualifiedName === data.fullQualifiedName);
  return {
    value: getCursorValue(node as BrowserNode<DataclassType>, isIvyType, typeAsList, inCodeBlock),
    firstLine: inCodeBlock && !isIvyType ? `import ${data.fullQualifiedName};\n` : undefined
  };
};
