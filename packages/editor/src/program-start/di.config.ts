import { FeatureModule } from '@eclipse-glsp/client';
import { IVY_TYPES } from '../types';
import { ActivateProgramStartQuickActionProvider } from './actions';

const ivyProgramStartActionModule = new FeatureModule(bind => {
  bind(IVY_TYPES.QuickActionProvider).to(ActivateProgramStartQuickActionProvider);
});

export default ivyProgramStartActionModule;
