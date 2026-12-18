import type { RoleMeta } from '@axonivy/process-editor-inscription-protocol';
import type { BrowserNode } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';

export const roleTreeData = (roles: RoleMeta[]): BrowserNode[] =>
  roles.map(role => ({
    value: role.id,
    info: role.label,
    icon: IvyIcons.User,
    children: roleTreeData(role.children),
    isLoaded: true
  }));
