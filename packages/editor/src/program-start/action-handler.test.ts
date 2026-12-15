import {
  ActionDispatcher,
  Bounds,
  type CommandExecutionContext,
  type FeedbackActionDispatcher,
  configureActionHandler,
  configureCommand,
  GChildElement,
  GModelRoot,
  InitializeCanvasBoundsAction,
  TYPES
} from '@eclipse-glsp/client';
import { Container, injectable } from 'inversify';
import { beforeEach, describe, expect, test } from 'vitest';

import { ProgramStartActivatedAction } from '@axonivy/process-editor-protocol';
import { createTestContainer } from '../utils/test-utils';
import { ProgramStartActivatedActionHandler } from './action-handler';
import { ProgramStartActivatedFeedbackAction, ProgramStartActivatedFeedbackCommand } from './feedback-action';

let root: GModelRoot;

@injectable()
class ProgramStartActivatedFeedbackCommandMock extends ProgramStartActivatedFeedbackCommand {
  override execute(context: CommandExecutionContext): GModelRoot {
    context.root = root;
    return super.execute(context);
  }
}

function createContainer(): Container {
  const container = createTestContainer();
  container.bind(ProgramStartActivatedActionHandler).toSelf().inSingletonScope();
  configureActionHandler(container, ProgramStartActivatedAction.KIND, ProgramStartActivatedActionHandler);
  configureCommand(container, ProgramStartActivatedFeedbackCommandMock);
  return container;
}

describe('ProgramStartActivatedActionHandler', () => {
  let actionDispatcher: ActionDispatcher;
  let feedbackDispatcher: FeedbackActionDispatcher;

  beforeEach(() => {
    const container = createContainer();
    actionDispatcher = container.get<ActionDispatcher>(TYPES.IActionDispatcher);
    feedbackDispatcher = container.get<FeedbackActionDispatcher>(TYPES.IFeedbackActionDispatcher);
    actionDispatcher.dispatch(InitializeCanvasBoundsAction.create(Bounds.EMPTY));
    root = new GModelRoot();
  });

  test('registers activation feedback for the element', async () => {
    await actionDispatcher.dispatch(ProgramStartActivatedAction.create('foo'));

    const feedbacks = feedbackDispatcher.getRegisteredFeedback();
    expect(feedbacks).to.have.lengthOf(1);
    expect(feedbacks[0]).toMatchObject({ kind: ProgramStartActivatedFeedbackCommand.KIND, elementId: 'foo' });
  });

  test('sets the activated css class on the element', async () => {
    const element = new GChildElement();
    element.id = 'foo';
    root.add(element);

    await actionDispatcher.dispatch(ProgramStartActivatedFeedbackAction.create('foo'));
    expect(element.cssClasses).to.include(ProgramStartActivatedFeedbackCommand.CSS_CLASS);
  });
});
