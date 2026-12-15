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
  activatedIDs: string[];
  deActivatedIDs?: string[];
}

export namespace ProgramStartActivatedFeedbackAction {
  export function create(options: { activatedIDs: string[]; deActivatedIDs?: string[] }): ProgramStartActivatedFeedbackAction {
    return {
      kind: ProgramStartActivatedFeedbackCommand.KIND,
      ...options
    };
  }
}

@injectable()
export class ProgramStartActivatedFeedbackCommand extends Command {
  static readonly KIND = 'programStartActivatedFeedback';
  static readonly CSS_CLASS = 'activated';

  protected activated: GChildElement[] = [];
  protected deactivated: GChildElement[] = [];

  constructor(@inject(TYPES.Action) protected readonly action: ProgramStartActivatedFeedbackAction) {
    super();
  }

  execute(context: CommandExecutionContext): GModelRoot {
    this.action.activatedIDs.forEach(id => {
      const element = context.root.index.getById(id);
      if (element instanceof GChildElement) {
        this.activated.push(element);
      }
    });
    this.action.deActivatedIDs?.forEach(id => {
      const element = context.root.index.getById(id);
      if (element instanceof GChildElement) {
        this.deactivated.push(element);
      }
    });
    return this.redo(context);
  }

  undo(context: CommandExecutionContext): GModelRoot {
    for (const element of this.activated) {
      removeCssClasses(element, ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    }
    for (const element of this.deactivated) {
      addCssClasses(element, ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    }
    return context.root;
  }

  redo(context: CommandExecutionContext): GModelRoot {
    for (const element of this.deactivated) {
      removeCssClasses(element, ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    }
    for (const element of this.activated) {
      addCssClasses(element, ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    }
    return context.root;
  }
}
