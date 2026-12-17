import type { Brand, UnionToIntersection, ValuesAsUnionDeep } from '../utils/type-helper';
import type {
  Cache,
  CacheArtifact,
  Data,
  DbQuery,
  DbSqlStatement,
  ElementProgramInterface,
  ElementWaitEvent,
  ErrorDefinition,
  InscriptionElementContext,
  InscriptionRequest,
  InscriptionSaveRequest,
  InscriptionType,
  JavaEventTimeout,
  JavaTimeout,
  MailHeaders,
  ProcessConfig,
  RestBody,
  RestPayloadMapping,
  RestResponse,
  RestTarget,
  SchemaKey,
  SoapOperation,
  SoapWsProcessException,
  StartPermission,
  WebserviceProcessConfig,
  WfTask
} from './inscription';
import type { GeneralData } from './part-data';

export type ConfigData = UnionToIntersection<Data['config']>;

export type ElementData = GeneralData & { config: ConfigData };

export type InscriptionData = Omit<InscriptionRequest, 'data' | 'defaults'> & {
  data: ElementData;
  defaults: ConfigData;
};

export type InscriptionSaveData = Omit<InscriptionSaveRequest, 'data'> & { data: ElementData };

export type ElementType = InscriptionType['id'];

export type SchemaKeys =
  | ValuesAsUnionDeep<SchemaKey>
  | keyof WfTask
  | keyof WfTask['expiry']
  | keyof WfTask['notification']
  | keyof MailHeaders
  | keyof StartPermission
  | keyof ErrorDefinition
  | keyof DbQuery
  | keyof DbSqlStatement
  | keyof Cache
  | keyof CacheArtifact
  | keyof SoapWsProcessException
  | keyof SoapOperation
  | keyof ProcessConfig
  | keyof WebserviceProcessConfig
  | keyof RestResponse
  | keyof RestPayloadMapping
  | keyof RestTarget
  | keyof RestBody
  | keyof JavaTimeout
  | keyof ElementProgramInterface
  | keyof ElementWaitEvent
  | keyof JavaEventTimeout;
export type SchemaPath = Brand<string, 'SchemaPath'>;

export interface InscriptionActionArgs {
  actionId:
    | 'newHtmlDialog'
    | 'newProcess'
    | 'newProgram'
    | 'newRestClient'
    | 'newWebServiceClient'
    | 'newDatabaseConfig'
    | 'openRestConfig'
    | 'openWsConfig'
    | 'openDatabaseConfig'
    | 'openCustomField'
    | 'openEndPage'
    | 'openCms'
    | 'openPage'
    | 'openProgram'
    | 'runAction';
  context: InscriptionElementContext;
  payload: string;
}
export type InscriptionActionArgsPayload = OpenActionPayload;
export interface OpenActionPayload {
  project: string;
  selection?: string;
  section?: string;
}
export const isOpenActionPayload = (obj: unknown): obj is OpenActionPayload => {
  return (
    typeof obj === 'object' &&
    obj !== null &&
    'project' in obj &&
    typeof obj.project === 'string' &&
    ('selection' in obj ? typeof obj.selection === 'string' : true) &&
    ('section' in obj ? typeof obj.section === 'string' : true)
  );
};
