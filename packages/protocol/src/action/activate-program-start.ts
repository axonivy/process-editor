import { Action } from '@eclipse-glsp/protocol';

export interface ActivateProgramStartAction extends Action {
  kind: typeof ActivateProgramStartAction.KIND;
  elementId: string;
}

export namespace ActivateProgramStartAction {
  export const KIND = 'activateProgramStart';

  export function create(elementId: string): ActivateProgramStartAction {
    return {
      kind: KIND,
      elementId
    };
  }
}
