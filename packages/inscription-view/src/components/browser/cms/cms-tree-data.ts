import type { ContentObject } from '@axonivy/process-editor-inscription-protocol';
import type { BrowserNode } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';

export type CmsTypeFilter = 'STRING' | 'FILE' | 'NONE';

export const cmsTreeData = (contentObjects: ContentObject[], typeFilter?: CmsTypeFilter): BrowserNode<ContentObject>[] =>
  contentObjects.flatMap(contentObject => {
    const children = cmsTreeData(contentObject.children, typeFilter);
    if (typeFilter !== undefined && typeFilter !== 'NONE' && contentObject.type !== typeFilter && children.length === 0) {
      return [];
    }
    return [
      {
        value: contentObject.name,
        info: contentObject.type,
        icon:
          contentObject.type === 'FOLDER'
            ? IvyIcons.FolderOpen
            : contentObject.type === 'FILE'
              ? IvyIcons.File
              : IvyIcons.ChangeType,
        data: contentObject,
        children,
        isLoaded: true
      }
    ];
  });
