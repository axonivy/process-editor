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

import { ProgramStartActivatedAction, ProgramStartActivationClearAction } from '@axonivy/process-editor-protocol';
import { StartEventNode } from '../diagram/model';
import { EventStartTypes } from '../diagram/view-types';
import { createTestContainer } from '../utils/test-utils';
import { ActivateProgramStartQuickActionProvider } from './actions';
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
  configureActionHandler(container, ProgramStartActivationClearAction.KIND, ProgramStartActivatedActionHandler);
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
    expect(feedbacks[0]).toMatchObject({ kind: ProgramStartActivatedFeedbackCommand.KIND, activatedIDs: ['foo'] });
  });

  test('clears activation feedback for all activated elements', async () => {
    const first = new GChildElement();
    first.id = 'foo';
    const second = new GChildElement();
    second.id = 'bar';
    root.add(first);
    root.add(second);

    await actionDispatcher.dispatch(ProgramStartActivatedAction.create('foo'));
    await actionDispatcher.dispatch(ProgramStartActivatedAction.create('bar'));
    expect(first.cssClasses).to.include(ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    expect(second.cssClasses).to.include(ProgramStartActivatedFeedbackCommand.CSS_CLASS);

    await actionDispatcher.dispatch(ProgramStartActivationClearAction.create());

    expect(first.cssClasses).to.not.include(ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    expect(second.cssClasses).to.not.include(ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    expect(feedbackDispatcher.getRegisteredFeedback()).toHaveLength(0);
  });

  test('sets the activated css class on the element', async () => {
    const element = new StartEventNode();
    element.id = 'foo';
    element.type = EventStartTypes.START_PROGRAM;
    root.add(element);
    const quickActionProvider = new ActivateProgramStartQuickActionProvider();

    expect(quickActionProvider.singleQuickAction(element)?.location).toBe('Left');
    expect(quickActionProvider.singleQuickAction(element)?.shortcut).toBe('KeyX');
    await actionDispatcher.dispatch(ProgramStartActivatedFeedbackAction.create({ activatedIDs: ['foo'] }));
    expect(element.cssClasses).to.include(ProgramStartActivatedFeedbackCommand.CSS_CLASS);
    expect(quickActionProvider.singleQuickAction(element)?.location).toBe('Hidden');
    expect(quickActionProvider.singleQuickAction(element)?.shortcut).toBeUndefined();
  });
});
