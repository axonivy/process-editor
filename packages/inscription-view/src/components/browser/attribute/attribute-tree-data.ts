import type { BrowserNode } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import type { MappingTreeData } from '../../parts/common/mapping-tree/mapping-tree-data';

export const attributeTreeData = (tree: MappingTreeData[]): BrowserNode<MappingTreeData>[] =>
  tree.map(node => ({
    value: node.attribute,
    info: node.simpleType,
    icon: IvyIcons.Attribute,
    data: node,
    children: attributeTreeData(node.children),
    isLoaded: node.isLoaded
  }));
