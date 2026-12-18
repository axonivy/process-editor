import type { ContentObject, ContentObjectType } from '@axonivy/process-editor-inscription-protocol';
import { BasicCheckbox, Button, Flex, toast, useBrowser, useReadonly } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEditorContext } from '../../../context/useEditorContext';
import { useFunction } from '../../../context/useFunction';
import { useMeta } from '../../../context/useMeta';
import { genQueryKey } from '../../../query/query-client';
import type { UseBrowserImplReturnValue } from '../useBrowser';
import { cmsTreeData, type CmsTypeFilter } from './cms-tree-data';

export const CMS_BROWSER_ID = 'cms' as const;

export type { CmsTypeFilter };

export type CmsOptions = {
  noApiCall?: boolean;
  typeFilter?: CmsTypeFilter;
};

export const useCmsBrowser = (location: string, options?: CmsOptions): UseBrowserImplReturnValue => {
  const { t } = useTranslation();
  const { context } = useEditorContext();
  const readonly = useReadonly();
  const [requiredProject, setRequiredProject] = useState(false);
  const contentObjects = useMeta('meta/cms/tree', { context, requiredProjects: requiredProject }, []).data;
  const tree = useMemo(() => cmsTreeData(contentObjects, options?.typeFilter), [contentObjects, options?.typeFilter]);
  const browser = useBrowser(tree);
  const selectedContentObject = browser.table.getSelectedRowModel().flatRows[0]?.original.data as ContentObject | undefined;

  const queryClient = useQueryClient();
  const addNewCmsString = useFunction(
    'meta/cms/newCmsString',
    { context, parentUri: '' },
    {
      onSuccess: () => {
        toast.info(t('browser.cms.addSuccess'));
        queryClient.invalidateQueries({ queryKey: genQueryKey('meta', 'cms', 'tree', { context, requiredProjects: requiredProject }) });
      },
      onError: error => {
        toast.error(t('browser.cms.addFailed'), { description: error.message });
      }
    }
  );

  return {
    id: CMS_BROWSER_ID,
    name: t('browser.cms.title'),
    icon: IvyIcons.Cms,
    browser,
    header: (
      <Flex direction='row' justifyContent='space-between'>
        <BasicCheckbox
          label={t('browser.cms.requiredProjects')}
          checked={requiredProject}
          onCheckedChange={() => setRequiredProject(value => !value)}
        />
        {!readonly && (
          <Button
            icon={IvyIcons.Plus}
            onClick={() => addNewCmsString.mutate({ context, parentUri: selectedContentObject?.fullPath ?? '' })}
            aria-label={t('browser.cms.add')}
            title={t('browser.cms.add')}
            disabled={!selectedContentObject || selectedContentObject.type !== 'FOLDER' || requiredProject}
          />
        )}
      </Flex>
    ),
    infoProvider: row => {
      const contentObject = row?.original.data as ContentObject | undefined;
      if (!contentObject) {
        return undefined;
      }
      const value = addIvyPathToValue(contentObject.fullPath, contentObject.type, location, options?.noApiCall);
      return (
        <>
          {value.length > 0 ? <b>{value}</b> : <span>{t('browser.emptyInfo')}</span>}
          <code>
            {Object.entries(contentObject.values).map(([key, text]) => (
              <div key={key}>
                <b>{`${key}: `}</b>
                {text}
              </div>
            ))}
          </code>
        </>
      );
    },
    canApply: row => {
      const contentObject = row?.original.data as ContentObject | undefined;
      return contentObject !== undefined && contentObject.type !== 'FOLDER';
    },
    applyModifier: row => {
      const contentObject = row?.original.data as ContentObject | undefined;
      return {
        value: contentObject ? addIvyPathToValue(contentObject.fullPath, contentObject.type, location, options?.noApiCall) : '',
        data: contentObject
      };
    }
  };
};

const addIvyPathToValue = (value: string, type: ContentObjectType, location: string, noApiCall?: boolean) => {
  if (noApiCall || value.length === 0) {
    return value;
  }
  if (type === 'FOLDER') {
    return value;
  }
  if (type === 'FILE' && location === 'attachments') {
    return `ivy.cm.findObject("${value}")`;
  } else if (type === 'FILE' && location !== 'message') {
    return `ivy.cms.cr("${value}")`;
  }
  return `ivy.cms.co("${value}")`;
};
