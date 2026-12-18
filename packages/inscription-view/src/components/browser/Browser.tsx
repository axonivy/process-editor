import { BasicDialogHeader, BrowsersView, Button, Dialog, DialogContent, DialogTrigger } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import { useTranslation } from 'react-i18next';
import { useAttributeBrowser } from './attribute/AttributeBrowser';
import { CMS_BROWSER_ID, useCmsBrowser, type CmsOptions } from './cms/CmsBrowser';
import { useConditionBuilder } from './conditionBuilder/useConditionBuilder';
import { useFuncBrowser } from './function/FunctionBrowser';
import { useRoleBrowser, type RoleOptions } from './role/RoleBrowser';
import { useTableColBrowser } from './tableCol/TableColBrowser';
import { useTypeBrowser } from './type/TypeBrowser';
import type { BrowserType, BrowserValue, UseBrowserImplReturnValue, UseBrowserReturnValue } from './useBrowser';

type BrowserProps = UseBrowserReturnValue & {
  types: BrowserType[];
  accept: (value: BrowserValue, type: BrowserType) => void;
  location: string;
  headerTitle?: string;
  headerDescription?: string;
  cmsOptions?: CmsOptions;
  roleOptions?: RoleOptions;
  initSearchFilter?: () => string;
};

const Browser = ({
  open,
  onOpenChange,
  types,
  accept,
  location,
  headerTitle,
  headerDescription,
  cmsOptions,
  roleOptions,
  initSearchFilter
}: BrowserProps) => {
  const { t } = useTranslation();
  const attrBrowser = useAttributeBrowser(location);
  const cmsBrowser = useCmsBrowser(location, cmsOptions);
  const funcBrowser = useFuncBrowser();
  const typeBrowser = useTypeBrowser(initSearchFilter ?? (() => ''), location);
  const tableColBrowser = useTableColBrowser();
  const roleBrowser = useRoleBrowser(roleOptions);
  const conditionBuilder = useConditionBuilder();

  const allBrowsers: UseBrowserImplReturnValue[] = [
    conditionBuilder,
    attrBrowser,
    cmsBrowser,
    funcBrowser,
    typeBrowser,
    tableColBrowser,
    roleBrowser
  ];
  const browsers = types
    .map(type => allBrowsers.find(browser => browser.id === type))
    .filter((browser): browser is UseBrowserImplReturnValue => browser !== undefined);
  const isCodeLocation = location.includes('code');
  const singleBrowserName = browsers.length === 1 ? browsers[0]?.name : undefined;
  const dialogTitle =
    headerTitle ?? (isCodeLocation ? t('browser.dialog.code.title') : (singleBrowserName ?? t('browser.dialog.title')));
  const dialogDescription =
    headerDescription ?? t(isCodeLocation ? 'browser.dialog.code.description' : 'browser.dialog.description');

  const applyBrowser = (name: string, result?: BrowserValue) => {
    const browser = browsers.find(candidate => candidate.name === name);
    if (!browser) {
      throw new Error(`Unknown browser: ${name}`);
    }
    if (browser.id === CMS_BROWSER_ID && result !== undefined && isCmsFolder(result.data)) {
      return;
    }
    onOpenChange(false);
    if (result !== undefined) {
      accept(result, browser.id);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button icon={IvyIcons.ListSearch} aria-label={t('common.label.browser')} title={t('common.label.browser')} />
      </DialogTrigger>
      <DialogContent className='browser-content' style={{ height: '80vh' }}>
        <BasicDialogHeader title={dialogTitle} description={dialogDescription} />
        <BrowsersView
          browsers={browsers}
          apply={applyBrowser}
          options={{
            search: { placeholder: t('common.label.search') },
            applyBtn: { label: t('common.label.apply') },
            cancelBtn: { label: t('common.label.cancel') }
          }}
        />
      </DialogContent>
    </Dialog>
  );
};

const isCmsFolder = (data: unknown): boolean => {
  return typeof data === 'object' && data !== null && 'type' in data && data.type === 'FOLDER';
};

export default Browser;
