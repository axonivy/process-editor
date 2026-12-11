import { FeatureModule } from '@eclipse-glsp/client';
import { IVY_TYPES } from '../types';
import { ActivateProgramStartQuickActionProvider, SearchProcessCallersActionProvider, StarProcessQuickActionProvider } from './actions';

const ivyStartActionModule = new FeatureModule(bind => {
  bind(IVY_TYPES.QuickActionProvider).to(StarProcessQuickActionProvider);
  bind(IVY_TYPES.QuickActionProvider).to(ActivateProgramStartQuickActionProvider);
  bind(IVY_TYPES.QuickActionProvider).to(SearchProcessCallersActionProvider);
});

export default ivyStartActionModule;
