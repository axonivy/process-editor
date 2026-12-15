import { ProgramStartActivatedAction } from '@axonivy/process-editor-protocol';
import { Action, type IActionHandler, type IFeedbackActionDispatcher, TYPES } from '@eclipse-glsp/client';
import { inject, injectable } from 'inversify';
import { ProgramStartActivatedFeedbackAction } from './feedback-action';

@injectable()
export class ProgramStartActivatedActionHandler implements IActionHandler {
  @inject(TYPES.IFeedbackActionDispatcher) protected feedbackDispatcher!: IFeedbackActionDispatcher;

  handle(action: Action) {
    if (ProgramStartActivatedAction.is(action)) {
      this.feedbackDispatcher.registerFeedback(this, [ProgramStartActivatedFeedbackAction.create(action.elementId)]);
    }
  }
}
