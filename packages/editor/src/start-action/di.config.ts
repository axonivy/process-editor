import { FeatureModule } from '@eclipse-glsp/client';
import { IVY_TYPES } from '../types';
import { SearchProcessCallersActionProvider, StartProcessQuickActionProvider } from './actions';

const ivyStartActionModule = new FeatureModule(bind => {
  bind(IVY_TYPES.QuickActionProvider).to(StartProcessQuickActionProvider);
  bind(IVY_TYPES.QuickActionProvider).to(SearchProcessCallersActionProvider);
});

export default ivyStartActionModule;
