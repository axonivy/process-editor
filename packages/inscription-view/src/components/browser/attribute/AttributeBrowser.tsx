import { useBrowser, type Browser, type BrowserNode, type DataTableFeatures } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import type { Row } from '@tanstack/react-table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEditorContext } from '../../../context/useEditorContext';
import { useMeta } from '../../../context/useMeta';
import { MappingTreeData } from '../../parts/common/mapping-tree/mapping-tree-data';
import { attributeTreeData } from './attribute-tree-data';

export const ATTRIBUTE_BROWSER_ID = 'attr' as const;

export const useAttributeBrowser = (location: string): Browser & { id: typeof ATTRIBUTE_BROWSER_ID } => {
  const { t } = useTranslation();
  const { elementContext: context } = useEditorContext();
  const { data: inVarInfo } = useMeta('meta/scripting/in', { context, location }, { variables: [], types: {} });
  const { data: outVarInfo } = useMeta('meta/scripting/out', { context, location }, { variables: [], types: {} });
  const variableInfo = useMemo(
    () =>
      location.endsWith('code')
        ? { variables: [...inVarInfo.variables, ...outVarInfo.variables], types: { ...inVarInfo.types, ...outVarInfo.types } }
        : inVarInfo,
    [inVarInfo, location, outVarInfo]
  );

  const [treeData, setTreeData] = useState<MappingTreeData[]>([]);
  useEffect(() => {
    // eslint-disable-next-line @eslint-react/set-state-in-effect
    setTreeData(MappingTreeData.of(variableInfo));
  }, [variableInfo]);

  const tree = useMemo(() => attributeTreeData(treeData), [treeData]);
  const loadChildren = useCallback(
    (row: Row<DataTableFeatures, BrowserNode>) => {
      const node = row.original.data as MappingTreeData | undefined;
      if (node) {
        setTreeData(current => MappingTreeData.loadChildrenFor(variableInfo, node.type, current));
      }
    },
    [variableInfo]
  );
  const browser = useBrowser(tree, { expandedState: true, loadChildren });

  return {
    id: ATTRIBUTE_BROWSER_ID,
    name: t('browser.attribute.title'),
    icon: IvyIcons.Attribute,
    browser,
    infoProvider: row => (row ? <code>{fullAttributePath(row)}</code> : undefined),
    applyModifier: row => ({ value: row ? fullAttributePath(row) : '' })
  };
};

const fullAttributePath = (row: Row<DataTableFeatures, BrowserNode>): string =>
  [...row.getParentRows().map(parent => parent.original.value), row.original.value].join('.');
