import { useBrowser, type Browser } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRoles } from '../../parts/common/role/useRoles';
import { AddRolePopover } from './AddRolePopover';
import { roleTreeData } from './role-tree-data';

export const ROLE_BROWSER = 'role' as const;

export type RoleOptions = {
  showTaskRoles?: boolean;
};

const initialExpandedState = { 0: true, 1: true, 2: true, 3: true };

type AddedRoleRequest = {
  id: number;
  name: string;
};

export const useRoleBrowser = (options?: RoleOptions): Browser & { id: typeof ROLE_BROWSER } => {
  const { t } = useTranslation();
  const { rolesAsTree } = useRoles(options?.showTaskRoles);
  const data = useMemo(() => roleTreeData(rolesAsTree), [rolesAsTree]);
  const browser = useBrowser(data, { expandedState: initialExpandedState });
  const [addedRole, setAddedRole] = useState<AddedRoleRequest>();
  const nextAddedRoleIdRef = useRef(0);
  const handledAddedRoleIdRef = useRef<number | undefined>(undefined);
  const selectedRole = browser.table.getSelectedRowModel().flatRows[0]?.original.value ?? '';

  useEffect(() => {
    const subscription = browser.table.atoms.globalFilter.subscribe(() => {
      const filter = browser.table.atoms.globalFilter.get();
      browser.table.setExpanded(filter.length > 0 ? true : initialExpandedState);
      browser.table.setRowSelection({});
    });
    return () => subscription.unsubscribe();
  }, [browser.table]);

  useEffect(() => {
    if (!addedRole || handledAddedRoleIdRef.current === addedRole.id) {
      return;
    }
    const newRow = browser.table.getRowModel().flatRows.find(row => row.original.value === addedRole.name);
    if (newRow) {
      handledAddedRoleIdRef.current = addedRole.id;
      newRow.getParentRow()?.toggleExpanded(true);
      browser.table.setRowSelection({ [newRow.id]: true });
    }
  }, [addedRole, data, browser.table]);

  return {
    id: ROLE_BROWSER,
    name: t('browser.role.title'),
    icon: IvyIcons.Users,
    browser,
    header: (
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <AddRolePopover
          value={selectedRole}
          table={browser.table}
          setAddedRoleName={name => setAddedRole({ id: ++nextAddedRoleIdRef.current, name })}
        />
      </div>
    ),
    infoProvider: row => row?.original.value,
    applyModifier: row => ({ value: row?.original.value ?? '' })
  };
};
