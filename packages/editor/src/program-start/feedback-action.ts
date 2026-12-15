import {
  Action,
  addCssClasses,
  Command,
  type CommandExecutionContext,
  GChildElement,
  GModelRoot,
  removeCssClasses,
  TYPES
} from '@eclipse-glsp/client';
import { inject, injectable } from 'inversify';

export interface ProgramStartActivatedFeedbackAction extends Action {
  kind: typeof ProgramStartActivatedFeedbackCommand.KIND;
  elementId: string;
}

export namespace ProgramStartActivatedFeedbackAction {
  export function create(elementId: string): ProgramStartActivatedFeedbackAction {
    return {
      kind: ProgramStartActivatedFeedbackCommand.KIND,
      elementId
    };
  }
}

@injectable()
export class ProgramStartActivatedFeedbackCommand extends Command {
  static readonly KIND = 'programStartActivatedFeedback';
  static readonly CSS_CLASS = 'activated';

  protected activatedElement?: GChildElement;

  constructor(@inject(TYPES.Action) protected readonly action: ProgramStartActivatedFeedbackAction) {
    super();
  }

  execute(context: CommandExecutionContext): GModelRoot {
    const element = context.root.index.getById(this.action.elementId);
    if (element instanceof GChildElement) {
      this.activatedElement = element;
    }
    return this.redo(context);
  }

  undo(context: CommandExecutionContext): GModelRoot {
    if (this.activatedElement) {
      removeCssClasses(this.activatedElement, ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    }
    return context.root;
  }

  redo(context: CommandExecutionContext): GModelRoot {
    if (this.activatedElement) {
      addCssClasses(this.activatedElement, ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    }
    return context.root;
  }
}
