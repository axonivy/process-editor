import { ActivateProgramStartAction } from '@axonivy/process-editor-protocol';
import { IvyIcons } from '@axonivy/ui-icons';
import { GModelElement } from '@eclipse-glsp/client';
import { t } from 'i18next';
import { injectable } from 'inversify';
import { StartEventNode } from '../diagram/model';
import { EventStartTypes } from '../diagram/view-types';
import { type QuickAction, SingleQuickActionProvider } from '../ui-tools/quick-action/quick-action';

@injectable()
export class ActivateProgramStartQuickActionProvider extends SingleQuickActionProvider {
  singleQuickAction(element: GModelElement): QuickAction | undefined {
    if (element instanceof StartEventNode && element.type === EventStartTypes.START_PROGRAM) {
      return {
        icon: IvyIcons.Play,
        title: t('quickAction.activateProgramStart', { hotkey: 'X' }),
        location: 'Left',
        sorting: 'A',
        action: ActivateProgramStartAction.create(element.id),
        readonlySupport: true,
        shortcut: 'KeyX',
        removeSelection: true
      };
    }
    return undefined;
  }
}
