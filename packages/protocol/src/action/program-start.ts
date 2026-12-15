import { Action, hasStringProp } from '@eclipse-glsp/protocol';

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

export interface ProgramStartActivatedAction extends Action {
  kind: typeof ProgramStartActivatedAction.KIND;
  elementId: string;
}

export namespace ProgramStartActivatedAction {
  export const KIND = 'programStartActivated';

  export function is(object: unknown): object is ProgramStartActivatedAction {
    return Action.hasKind(object, KIND) && hasStringProp(object, 'elementId');
  }

  export function create(elementId: string): ProgramStartActivatedAction {
    return {
      kind: KIND,
      elementId
    };
  }
}
