import { configureActionHandler, configureCommand, FeatureModule } from '@eclipse-glsp/client';
import { ProgramStartActivatedAction, ProgramStartActivationClearAction } from '@axonivy/process-editor-protocol';
import { IVY_TYPES } from '../types';
import { ActivateProgramStartQuickActionProvider } from './actions';
import { ProgramStartActivatedActionHandler } from './action-handler';
import { ProgramStartActivatedFeedbackCommand } from './feedback-action';

const ivyProgramStartActionModule = new FeatureModule((bind, _unbind, isBound) => {
  bind(IVY_TYPES.QuickActionProvider).to(ActivateProgramStartQuickActionProvider);
  bind(ProgramStartActivatedActionHandler).toSelf().inSingletonScope();
  configureActionHandler({ bind, isBound }, ProgramStartActivatedAction.KIND, ProgramStartActivatedActionHandler);
  configureActionHandler({ bind, isBound }, ProgramStartActivationClearAction.KIND, ProgramStartActivatedActionHandler);
  configureCommand({ bind, isBound }, ProgramStartActivatedFeedbackCommand);
});

export default ivyProgramStartActionModule;
