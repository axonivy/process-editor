import { ProgramStartActivatedAction, ProgramStartActivationClearAction } from '@axonivy/process-editor-protocol';
import { Action, type IActionHandler, type IFeedbackActionDispatcher, TYPES } from '@eclipse-glsp/client';
import { inject, injectable } from 'inversify';
import { ProgramStartActivatedFeedbackAction } from './feedback-action';

@injectable()
export class ProgramStartActivatedActionHandler implements IActionHandler {
  @inject(TYPES.IFeedbackActionDispatcher) protected feedbackDispatcher!: IFeedbackActionDispatcher;

  private activatedElementIDs: Set<string> = new Set();

  handle(action: Action) {
    if (ProgramStartActivatedAction.is(action)) {
      this.activatedElementIDs.add(action.elementId);
      this.feedbackDispatcher.registerFeedback(this, [
        ProgramStartActivatedFeedbackAction.create({ activatedIDs: [...this.activatedElementIDs] })
      ]);
    } else if (ProgramStartActivationClearAction.is(action)) {
      const feedbackAction = ProgramStartActivatedFeedbackAction.create({
        activatedIDs: [],
        deActivatedIDs: [...this.activatedElementIDs]
      });
      this.feedbackDispatcher.deregisterFeedback(this, [feedbackAction]);
      this.activatedElementIDs.clear();
    }
  }
}
