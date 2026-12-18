import type { DatabaseColumn } from '@axonivy/process-editor-inscription-protocol';
import { useBrowser, type Browser, type BrowserNode } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useEditorContext } from '../../../context/useEditorContext';
import { useMeta } from '../../../context/useMeta';
import { useQueryData } from '../../parts/query/useQueryData';

export const TABLE_COL_BROWSER_ID = 'tablecol' as const;

export const useTableColBrowser = (): Browser & { id: typeof TABLE_COL_BROWSER_ID } => {
  const { t } = useTranslation();
  const { elementContext: context } = useEditorContext();
  const { config } = useQueryData();
  const database = config?.query?.dbName;
  const sql = config?.query?.sql;
  const columnMetas = useMeta(
    'meta/database/columns',
    { context, database: database ?? '', table: sql?.table ?? '' },
    [],
    { disable: database === undefined || sql === undefined }
  ).data;
  const select = sql?.select;
  const columns = useMemo(() => {
    const selected = select ?? [];
    const filtered = selected.length > 1 || selected[0] !== '*' ? columnMetas.filter(column => selected.includes(column.name)) : columnMetas;
    return filtered.map<BrowserNode<DatabaseColumn>>(column => ({
      value: column.name,
      info: column.type,
      data: column,
      children: []
    }));
  }, [columnMetas, select]);
  const browser = useBrowser(columns);

  return {
    id: TABLE_COL_BROWSER_ID,
    name: t('browser.tableCol.title'),
    icon: IvyIcons.Rule,
    browser,
    emptyMessage: t('browser.empty'),
    infoProvider: row => (row ? <><b>{row.original.value}</b> {row.original.info}</> : undefined),
    applyModifier: row => ({ value: row?.original.value ?? '', data: row?.original.data })
  };
};
