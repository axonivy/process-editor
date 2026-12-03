/* eslint-disable @typescript-eslint/ban-ts-comment */
import type {
  CallableStart,
  ConfigData,
  ConnectorRef,
  ContentObject,
  DatabaseClient,
  DatabaseColumn,
  DataclassType,
  ElementData,
  ErrorStartMeta,
  EventCodeMeta,
  Group,
  InscriptionActionArgs,
  InscriptionElementContext,
  InscriptionMetaRequestTypes,
  JavaType,
  PredefinedCustomField,
  ProgramInterface,
  RestClient,
  RestClientRequest,
  RestResource,
  RoleMeta,
  ScriptingDataArgs,
  ValidationResult,
  VariableInfo,
  WebServiceClient,
  WebServiceOperation
} from '@axonivy/process-editor-inscription-protocol';
import { DEFAULT_DATA, EMPTY_ROLE, EMPTY_VAR_INFO } from '@axonivy/process-editor-inscription-protocol';
import { ReadonlyProvider } from '@axonivy/ui-components';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { queries, Queries, RenderHookOptions, RenderOptions } from '@testing-library/react';
import { render, renderHook } from '@testing-library/react';
import { deepmergeCustom, type DeepMergeNoFilteringURI } from 'deepmerge-ts';
import i18n from 'i18next';
import type { ReactElement, ReactNode } from 'react';
import { useRef, useState } from 'react';
import { initReactI18next } from 'react-i18next';
import enTranslation from '../../../editor/src/translation/process-editor/en.json';
import { ClientContextProvider, type ClientContext } from '../context/useClient';
import { DataContextProvider, type DataContext } from '../context/useDataContext';
import { DEFAULT_EDITOR_CONTEXT, EditorContextProvider } from '../context/useEditorContext';
import { OpenApiContextProvider } from '../context/useOpenApi';
import type { DeepPartial } from './type-utils';

type ContextHelperProps = {
  elementContext?: InscriptionElementContext;
  data?: DeepPartial<ElementData>;
  setData?: (data: ElementData) => void;
  defaultData?: DeepPartial<ConfigData>;
  initData?: DeepPartial<ElementData>;
  validations?: ValidationResult[];
  action?: (action: InscriptionActionArgs) => void;
  meta?: {
    roleTree?: RoleMeta;
    taskRoles?: RoleMeta[];
    expiryErrors?: ErrorStartMeta[];
    callableStarts?: CallableStart[];
    eventCodes?: EventCodeMeta[];
    outScripting?: VariableInfo;
    inScripting?: VariableInfo;
    connectors?: DeepPartial<ConnectorRef[]>;
    databases?: DatabaseClient[];
    tables?: string[];
    columns?: DatabaseColumn[];
    wsClients?: WebServiceClient[];
    wsPorts?: string[];
    wsOperations?: WebServiceOperation[];
    wsProperties?: string[];
    restClients?: RestClient[];
    restClientUri?: string;
    restHeaders?: string[];
    restContentTypes?: string[];
    restResource?: DeepPartial<RestResource>;
    restResources?: DeepPartial<RestResource[]>;
    restProperties?: string[];
    restEntityTypes?: string[];
    restEntityInfo?: VariableInfo;
    javaClasses?: ProgramInterface[];
    groups?: DeepPartial<Group[]>;
    contentObject?: ContentObject[];
    datatypes?: JavaType[];
    ivyTypes?: JavaType[];
    dataClasses?: DataclassType[];
    tags?: string[];
    customFields?: PredefinedCustomField[];
  };
  editor?: { title?: string; readonly?: boolean };
};

const customizedDeepmerge = deepmergeCustom<unknown, { DeepMergeFilterValuesURI: DeepMergeNoFilteringURI }>({
  filterValues: false,
  mergeArrays: false
});

const initTranslation = () => {
  if (i18n.isInitializing || i18n.isInitialized) return;
  i18n.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: 'en',
    ns: ['process-editor'],
    defaultNS: 'process-editor',
    resources: { en: { 'process-editor': enTranslation } }
  });
};

const ContextHelper = (
  props: ContextHelperProps & {
    children: ReactNode;
  }
) => {
  const d = props.data ? customizedDeepmerge(DEFAULT_DATA, props.data) : DEFAULT_DATA;
  const data: DataContext = {
    // @ts-ignore
    data: props.data ? customizedDeepmerge(DEFAULT_DATA, props.data) : DEFAULT_DATA,
    // @ts-ignore
    setData: props.setData ? getData => props.setData(getData(d)) : () => {},
    // @ts-ignore
    defaultData: props.defaultData ? customizedDeepmerge(DEFAULT_DATA.config, props.defaultData) : DEFAULT_DATA.config,
    // @ts-ignore
    initData: props.initData ? customizedDeepmerge(DEFAULT_DATA, props.initData) : DEFAULT_DATA,
    validations: props.validations ?? []
  };
  const client: ClientContext = {
    // @ts-ignore
    client: {
      meta<TMeta extends keyof InscriptionMetaRequestTypes>(
        path: TMeta,
        args: InscriptionMetaRequestTypes[TMeta][0]
      ): Promise<InscriptionMetaRequestTypes[TMeta][1]> {
        switch (path) {
          case 'meta/start/dialogs':
          case 'meta/start/triggers':
          case 'meta/start/calls':
            return Promise.resolve(props.meta?.callableStarts ?? []);
          case 'meta/workflow/customFields':
            return Promise.resolve(props.meta?.customFields ?? []);
          case 'meta/workflow/roleTree':
            return Promise.resolve(props.meta?.roleTree ?? EMPTY_ROLE);
          case 'meta/workflow/taskRoles':
            return Promise.resolve(props.meta?.taskRoles ?? []);
          case 'meta/workflow/errorStarts':
            return Promise.resolve(props.meta?.expiryErrors ?? []);
          case 'meta/workflow/errorCodes':
          case 'meta/workflow/signalCodes':
            return Promise.resolve(props.meta?.eventCodes ?? []);
          case 'meta/scripting/out':
            if (props.meta?.outScripting) {
              return Promise.resolve(props.meta.outScripting);
            }
            return Promise.resolve(
              (args as ScriptingDataArgs).location === 'result'
                ? { types: {}, variables: [{ attribute: 'result', description: '', type: '<>', simpleType: '<>' }] }
                : EMPTY_VAR_INFO
            );
          case 'meta/scripting/in':
            return Promise.resolve(props.meta?.inScripting ?? EMPTY_VAR_INFO);
          case 'meta/connector/out':
            return Promise.resolve(props.meta?.connectors ? (props.meta.connectors as ConnectorRef[]) : []);
          case 'meta/database/clients':
            return Promise.resolve(props.meta?.databases ?? []);
          case 'meta/database/tables':
            return Promise.resolve(props.meta?.tables ?? []);
          case 'meta/database/columns':
            return Promise.resolve(props.meta?.columns ?? []);
          case 'meta/webservice/clients':
            return Promise.resolve(props.meta?.wsClients ?? []);
          case 'meta/webservice/ports':
            return Promise.resolve(props.meta?.wsPorts ?? []);
          case 'meta/webservice/operations':
            return Promise.resolve(props.meta?.wsOperations ?? []);
          case 'meta/webservice/properties':
            return Promise.resolve(props.meta?.wsProperties ?? []);
          case 'meta/rest/clients':
            return Promise.resolve(props.meta?.restClients ?? []);
          case 'meta/rest/clientUri':
            return Promise.resolve(props.meta?.restClientUri ?? '');
          case 'meta/rest/headers':
            return Promise.resolve(props.meta?.restHeaders ?? []);
          case 'meta/rest/contentTypes':
            return Promise.resolve(props.meta?.restContentTypes ?? []);
          case 'meta/rest/resource':
            return Promise.resolve((props.meta?.restResource ?? {}) as RestResource);
          case 'meta/rest/resources':
            return (args as RestClientRequest).clientId !== ''
              ? Promise.resolve((props.meta?.restResources ?? []) as RestResource[])
              : Promise.resolve([]);
          case 'meta/rest/properties':
            return Promise.resolve(props.meta?.restProperties ?? []);
          case 'meta/rest/entityTypes':
          case 'meta/rest/resultTypes':
            return Promise.resolve(props.meta?.restEntityTypes ?? []);
          case 'meta/rest/entityInfo':
            return Promise.resolve(props.meta?.restEntityInfo ?? EMPTY_VAR_INFO);
          case 'meta/program/types':
            return Promise.resolve(props.meta?.javaClasses ?? []);
          case 'meta/program/editor':
            return Promise.resolve((props.meta?.groups ?? []) as Group[]);
          case 'meta/cms/tree':
            return Promise.resolve(props.meta?.contentObject ?? []);
          case 'meta/scripting/ivyTypes':
            return Promise.resolve(props.meta?.ivyTypes ?? []);
          case 'meta/scripting/dataClasses':
            return Promise.resolve(props.meta?.dataClasses ?? []);
          case 'meta/workflow/tags':
            return Promise.resolve(props.meta?.tags ?? []);
          default:
            throw Error('mock meta path not programmed');
        }
      },
      action: props.action ?? (() => {})
    }
  };
  const editorContext = JSON.parse(JSON.stringify(DEFAULT_EDITOR_CONTEXT));
  if (props.elementContext) {
    editorContext.elementContext = props.elementContext;
  }
  if (props.editor?.title) {
    editorContext.type.shortLabel = props.editor.title;
  }
  const editorRef = useRef(null);
  editorContext.editorRef = editorRef;
  const [queryClient] = useState(() => new QueryClient());
  initTranslation();
  return (
    <div ref={editorRef}>
      <ReadonlyProvider readonly={props.editor?.readonly ?? false}>
        <EditorContextProvider context={editorContext}>
          <ClientContextProvider client={client.client}>
            <QueryClientProvider client={queryClient}>
              <DataContextProvider context={data}>
                <OpenApiContextProvider>{props.children}</OpenApiContextProvider>
              </DataContextProvider>
            </QueryClientProvider>
          </ClientContextProvider>
        </EditorContextProvider>
      </ReadonlyProvider>
    </div>
  );
};

const customRender = (ui: ReactElement, options?: Omit<RenderOptions, 'wrapper'> & { wrapperProps: ContextHelperProps }) =>
  render(ui, { wrapper: props => <ContextHelper {...props} {...options?.wrapperProps} />, ...options });

const customRenderHook = <
  Result,
  Props,
  Q extends Queries = typeof queries,
  Container extends Element | DocumentFragment = HTMLElement,
  BaseElement extends Element | DocumentFragment = Container
>(
  render: (initialProps: Props) => Result,
  options?: RenderHookOptions<Props, Q, Container, BaseElement> & { wrapperProps: ContextHelperProps }
) => renderHook(render, { wrapper: props => <ContextHelper {...props} {...options?.wrapperProps} />, ...options });

export * from './collapsible-utils';
export * from './combobox-utils';
export * from './select-utils';
export * from './table-utils';
export * from './type-utils';
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
export { customRender, customRenderHook };
