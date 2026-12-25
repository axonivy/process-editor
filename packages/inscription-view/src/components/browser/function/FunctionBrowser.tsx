import type { Function } from '@axonivy/process-editor-inscription-protocol';
import { useBrowser, type Browser, type BrowserNode, type DataTableFeatures } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import type { Row } from '@tanstack/react-table';
import DOMPurify from 'dompurify';
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useEditorContext } from '../../../context/useEditorContext';
import { useMeta } from '../../../context/useMeta';
import { functionTreeData } from './function-tree-data';
import { getParentNames } from './parent-name';

export const FUNCTION_BROWSER_ID = 'func' as const;

export const useFuncBrowser = (): Browser & {
  id: typeof FUNCTION_BROWSER_ID;
  pagination: NonNullable<Browser['pagination']>;
} => {
  const { t } = useTranslation();
  const { context } = useEditorContext();
  const { data: functions } = useMeta('meta/scripting/functions', undefined, []);
  const tree = useMemo(() => functionTreeData(functions, t('browser.function.noType')), [functions, t]);
  const browser = useBrowser(tree, { expandedState: { 0: true } });
  useEffect(() => {
    const subscription = browser.table.atoms.globalFilter.subscribe(() => {
      const filter = browser.table.atoms.globalFilter.get();
      browser.table.setExpanded(filter.length > 0 ? true : { 0: true });
      browser.table.setRowSelection({});
    });
    return () => subscription.unsubscribe();
  }, [browser.table]);
  const selectedRow = browser.table.getSelectedRowModel().flatRows[0];
  const selectedFunction = selectedRow?.original.data as Function | undefined;
  const parentFunction = selectedRow?.getParentRow()?.original.data as Function | undefined;
  const selectedType = parentFunction?.returnType ?? selectedFunction?.returnType;
  const { data: doc } = useMeta(
    'meta/scripting/apiDoc',
    {
      context,
      method: selectedFunction?.name ?? '',
      paramTypes: selectedFunction?.params.map(param => param.type) ?? [],
      type: selectedType ? `${selectedType.packageName}.${selectedType.simpleName}` : ''
    },
    ''
  );

  return {
    id: FUNCTION_BROWSER_ID,
    name: t('browser.function.title'),
    icon: IvyIcons.Function,
    browser,
    virtualized: true,
    pagination: {
      pageSize: 100,
      loadMoreLabel: (visibleRows, totalRows) => t('browser.function.loadMore', { rowNumber: visibleRows, rowCount: totalRows })
    },
    infoProvider: row => functionInfo(row, doc),
    applyModifier: row => ({ value: row ? getParentNames(row).reverse().join('.') : '' })
  };
};

const functionInfo = (row: Row<DataTableFeatures, BrowserNode> | undefined, doc: string) => {
  if (!row) {
    return undefined;
  }
  const value = getParentNames(row).reverse().join('.');
  return (
    <pre
      // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(`<b>${value}</b>${doc}`) }}
    />
  );
};
