import type { DataclassType } from '@axonivy/process-editor-inscription-protocol';
import { BasicCheckbox, Flex, useBrowser, type Browser, type BrowserNode } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import DOMPurify from 'dompurify';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useEditorContext } from '../../../context/useEditorContext';
import { useMeta } from '../../../context/useMeta';
import { getCursorValue } from './cursor-value';
import { useTypeData } from './type-data';
import { typeBrowserApply } from './typeBrowserApply';

export const TYPE_BROWSER_ID = 'type' as const;

export const useTypeBrowser = (initSearchFilter: () => string, location: string): Browser & { id: typeof TYPE_BROWSER_ID } => {
  const { t } = useTranslation();
  const { context } = useEditorContext();
  const [initialSearch] = useState(initSearchFilter);
  const [allTypesSearchActive, setAllTypesSearchActive] = useState(false);
  const [mainFilter, setMainFilter] = useState(initialSearch);
  const [typeAsList, setTypeAsList] = useState(false);

  const dataClasses = useMeta('meta/scripting/dataClasses', context, []).data;
  const ivyTypes = useMeta('meta/scripting/ivyTypes', undefined, []).data;
  const ownTypes = useMeta('meta/scripting/ownTypes', { context, limit: 100, type: '' }, [], { disable: allTypesSearchActive }).data;
  const { data: allDatatypes, isFetching } = useMeta(
    'meta/scripting/allTypes',
    { context, limit: 150, type: mainFilter },
    [],
    { disable: !allTypesSearchActive }
  );
  const types = useTypeData(dataClasses, ivyTypes, ownTypes, allDatatypes, allTypesSearchActive);
  const browser = useBrowser(types, { initialSearch, expandedState: true });
  const selectedNode = browser.table.getSelectedRowModel().flatRows[0]?.original;
  const selectedType = selectedNode?.data as DataclassType | undefined;
  const { data: doc } = useMeta('meta/scripting/apiDoc', { context, method: '', paramTypes: [], type: selectedType?.fullQualifiedName ?? '' }, '');

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const subscription = browser.table.atoms.globalFilter.subscribe(() => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
      browser.table.setRowSelection({});
      timer = setTimeout(() => {
        setMainFilter(browser.table.atoms.globalFilter.get());
        browser.table.setExpanded(true);
      }, 150);
    });
    return () => {
      if (timer !== undefined) {
        clearTimeout(timer);
      }
      subscription.unsubscribe();
    };
  }, [browser.table]);

  const applyValue = (node: BrowserNode | undefined) => {
    if (!node) {
      return '';
    }
    const data = node.data as DataclassType | undefined;
    const isIvyType = data !== undefined && ivyTypes.some(javaType => javaType.fullQualifiedName === data.fullQualifiedName);
    return getCursorValue(node as BrowserNode<DataclassType>, isIvyType, typeAsList, location.includes('code'));
  };

  return {
    id: TYPE_BROWSER_ID,
    name: t('browser.type.title'),
    icon: IvyIcons.DataClass,
    browser,
    emptyMessage: t('browser.type.empty'),
    header: (
      <BasicCheckbox
        label={t('browser.type.searchAllTypes')}
        checked={allTypesSearchActive}
        onCheckedChange={() => {
          setAllTypesSearchActive(active => !active);
          browser.table.setRowSelection({});
        }}
      />
    ),
    footer: (
      <Flex direction='column' gap={1}>
        {isFetching && (
          <div className='loader-message'>
            <p>{t('browser.type.loadingTypes')}</p>
          </div>
        )}
        <BasicCheckbox label={t('browser.type.asList')} checked={typeAsList} onCheckedChange={() => setTypeAsList(active => !active)} />
      </Flex>
    ),
    infoProvider: row =>
      selectedType ? (
        <>
          <b>{applyValue(row?.original)}</b>
          <span
            // eslint-disable-next-line @eslint-react/dom-no-dangerously-set-innerhtml
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(doc) }}
          />
        </>
      ) : undefined,
    applyModifier: row => typeBrowserApply(row?.original, ivyTypes, typeAsList, location.includes('code'))
  };
};
