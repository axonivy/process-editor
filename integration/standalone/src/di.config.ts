import {
  createIvyDiagramContainer,
  IVY_ACCESSIBILITY_MODULES,
  ivyBreakpointModule,
  ivyHistoryModule,
  ivyProgramStartActionModule,
  ivyStandaloneCopyPasteModule,
  ivyThemeModule
} from '@axonivy/process-editor';
import { ivyInscriptionModule } from '@axonivy/process-editor-inscription';
import type { InscriptionContext } from '@axonivy/process-editor-inscription-protocol';
import type { ThemeMode } from '@axonivy/process-editor-protocol';
import type { IDiagramOptions } from '@eclipse-glsp/client';
import { createDiagramOptionsModule, standaloneExportModule, standaloneSelectModule, undoRedoModule } from '@eclipse-glsp/client';
import type { Container } from 'inversify';
import ivyStandaloneBreakpointModule from './breakpoint/di.config';
import ivyDirtyStateModule from './dirty-state/di.config';
import ivyNavigationModule from './navigate/di.config';
import { ivyReactQueryDevToolsModule } from './query-client-devtools/di.config';
import ivyStandaloneStartProcessModule from './start-process/di.config';
import { ivyStartupDiagramModule } from './startup';

export interface IvyDiagramOptions extends IDiagramOptions {
  select: string | null;
  theme: ThemeMode;
  inscriptionContext: InscriptionContext & { server: string };
}

export default function createContainer(options: IvyDiagramOptions): Container {
  const container = createIvyDiagramContainer(
    'sprotty',
    createDiagramOptionsModule(options),
    // standalone modules
    standaloneSelectModule,
    standaloneExportModule,
    undoRedoModule,
    ivyStandaloneBreakpointModule,
    ivyStandaloneCopyPasteModule,
    ivyStandaloneStartProcessModule,
    ivyProgramStartActionModule,
    ivyThemeModule,
    ivyReactQueryDevToolsModule,
    ivyBreakpointModule,

    // ivyNavigationModule is a replacement for navigationModule but it is already removed in the default IvyDiagramContainer
    ivyNavigationModule,
    ivyDirtyStateModule,
    ivyInscriptionModule,
    ivyHistoryModule,
    ivyStartupDiagramModule,
    ...IVY_ACCESSIBILITY_MODULES
  );
  return container;
}
