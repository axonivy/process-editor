import type { PredefinedCustomField, WfCustomField, WorkflowType } from '@axonivy/process-editor-inscription-protocol';
import { CUSTOM_FIELD_TYPE } from '@axonivy/process-editor-inscription-protocol';
import {
  ComboCell,
  dataTableHelper,
  SelectCell,
  SortableHeader,
  Table,
  TableBody,
  TableCell,
  TableResizableHeader
} from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import { flexRender } from '@tanstack/react-table';
import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useAction } from '../../../../context/useAction';
import { useEditorContext } from '../../../../context/useEditorContext';
import { useMeta } from '../../../../context/useMeta';
import type { SelectItem } from '../../../widgets/select/Select';
import { ScriptCell } from '../../../widgets/table/cell/ScriptCell';
import { PathCollapsible } from '../path/PathCollapsible';
import { ValidationRow } from '../path/validation/ValidationRow';
import { useResizableEditableTable } from '../table/useResizableEditableTable';
import { resolveProject } from './custom-field-utils';

type CustomFieldTableProps = {
  data: WfCustomField[];
  onChange: (change: WfCustomField[]) => void;
  type: WorkflowType;
};

const EMPTY_WFCUSTOMFIELD: WfCustomField = { name: '', type: 'STRING', value: '' } as const;

const CUSTOM_FIELD_SECTIONS: Record<WorkflowType, string> = {
  START: 'Starts',
  TASK: 'Tasks',
  CASE: 'Cases'
};

const { columnHelper } = dataTableHelper<WfCustomField>();

const CustomFieldTable = ({ data, onChange, type }: CustomFieldTableProps) => {
  const { t } = useTranslation();
  const items = useMemo<SelectItem[]>(() => Object.entries(CUSTOM_FIELD_TYPE).map(([value, label]) => ({ label, value })), []);

  const { context, elementContext } = useEditorContext();

  const predefinedCustomField: Array<PredefinedCustomField> = useMeta('meta/workflow/customFields', { context, type: type }, []).data;

  const columns = useMemo(
    () =>
      columnHelper.columns([
        columnHelper.accessor('name', {
          header: ({ column }) => <SortableHeader column={column} name={t('common.label.name')} />,
          cell: cell => (
            <ComboCell
              options={predefinedCustomField.filter(pcf => !data.find(d => d.name === pcf.name)).map(pcf => ({ value: pcf.name }))}
              cell={cell}
            />
          )
        }),
        columnHelper.accessor('type', {
          header: ({ column }) => <SortableHeader column={column} name={t('common.label.type')} />,
          cell: cell => <SelectCell cell={cell} items={items} modal={false} />
        }),
        columnHelper.accessor('value', {
          header: ({ column }) => <SortableHeader column={column} name={t('label.expression')} />,
          cell: cell => (
            <ScriptCell cell={cell} type={CUSTOM_FIELD_TYPE[cell.row.original.type]} browsers={['attr', 'func', 'type', 'cms']} />
          )
        })
      ]),
    [data, items, predefinedCustomField, t]
  );

  const updateCustomFields = (data: Array<WfCustomField>, rowIndex: number, columnId: string) => {
    if (columnId !== 'name') {
      return data;
    }
    return data.map((customField, index) => {
      if (index === rowIndex) {
        const predefinedField = predefinedCustomField.find(pcf => pcf.name === customField.name);
        if (predefinedField && predefinedField.type !== customField.type) {
          return { ...customField, type: predefinedField.type };
        }
        return customField;
      }
      return customField;
    });
  };

  const { table, selectedRowActions, showAddButton } = useResizableEditableTable({
    data,
    columns,
    onChange,
    emptyDataObject: EMPTY_WFCUSTOMFIELD,
    specialUpdateData: updateCustomFields
  });

  const openAction = useAction('openCustomField');
  const action = () => {
    const project = resolveProject(table, predefinedCustomField);
    const selectedRow = table.getSelectedRowModel().rows[0];

    if (selectedRow) {
      openAction({
        project: project ?? elementContext.project,
        selection: selectedRow.original.name,
        section: CUSTOM_FIELD_SECTIONS[type]
      });
      return;
    }

    openAction(project ? { project } : undefined);
  };

  const tableActions = selectedRowActions();
  tableActions.push({
    label: t('label.openCustomField'),
    icon: IvyIcons.GoToSource,
    action
  });

  return (
    <PathCollapsible path='customFields' label={t('label.customFields')} defaultOpen={data.length > 0} controls={tableActions}>
      <div>
        <Table>
          <TableResizableHeader headerGroups={table.getHeaderGroups()} onClick={() => table.setRowSelection({})} />
          <TableBody>
            {table.getRowModel().rows.map(row => (
              <ValidationRow row={row} key={row.id} rowPathSuffix={row.original.name}>
                {row.getVisibleCells().map(cell => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </ValidationRow>
            ))}
          </TableBody>
        </Table>
        {showAddButton()}
      </div>
    </PathCollapsible>
  );
};

export default memo(CustomFieldTable);
