// @jsxRuntime automatic
import { UpdatePaletteItems } from '@axonivy/process-editor-protocol';
import { Flex, Popover, PopoverArrow, PopoverContent, Toolbar } from '@axonivy/ui-components';
import {
  Action,
  DisposableCollection,
  EnableDefaultToolsAction,
  EnableToolPaletteAction,
  GModelRoot,
  type IActionDispatcher,
  type IActionHandler,
  type IEditModeListener,
  ISelectionListener,
  MouseListener,
  SelectionService,
  SetUIExtensionVisibilityAction,
  TYPES,
  isNotUndefined
} from '@eclipse-glsp/client';
import { inject, injectable, multiInject, postConstruct } from 'inversify';
import React from 'react';
import { IVY_TYPES } from '../../types';
import { ReactUIExtension } from '../../utils/react-ui-extension';
import {
  DefaultSelectButton,
  MarqueeToolButton,
  type ToolBarButton,
  ToolBarButtonLocation,
  type ToolBarButtonProvider,
  compareButtons
} from './button';
import { ToolBarButton as ToolBarButtonComponent } from './components/ToolBarButton';
import { ToolBarOptions } from './components/ToolBarOptionsMenu';
import { ToolBarPaletteMenu } from './components/ToolBarPaletteMenu';
import { UndoRedoButtons } from './components/UndoRedoButtons';
import { ShowToolBarOptionsMenuAction } from './options/action';
import { ShowToolBarMenuAction } from './tool-bar-menu';

export type ToolBarButtonClickEvent = {
  source: ToolBarButton;
  reference?: HTMLButtonElement;
};

@injectable()
export class ToolBar extends ReactUIExtension implements IActionHandler, IEditModeListener, ISelectionListener {
  static readonly ID = 'ivy-tool-bar';

  @inject(TYPES.IActionDispatcher) protected readonly actionDispatcher!: IActionDispatcher;
  @inject(SelectionService) protected readonly selectionService!: SelectionService;
  @multiInject(IVY_TYPES.ToolBarButtonProvider) protected toolBarButtonProvider!: ToolBarButtonProvider[];

  protected lastButtonClickEvent?: ToolBarButtonClickEvent;
  protected lastMenuButtonClickEvent?: ToolBarButtonClickEvent;
  protected activeMenuAction?: ShowToolBarMenuAction | ShowToolBarOptionsMenuAction;

  protected toDisposeOnDisable = new DisposableCollection();
  protected override toDisposeOnHide = new DisposableCollection();

  id(): string {
    return ToolBar.ID;
  }

  @postConstruct()
  protected init() {
    this.toDisposeOnDisable.push(this.editorContext.onEditModeChanged(() => this.editModeChanged()));
    this.toDisposeOnDisable.push(this.editorContext.onModelRootChanged(() => this.update()));
  }

  containerClass() {
    return ToolBar.ID;
  }

  protected override initializeContents(containerElement: HTMLElement) {
    super.initializeContents(containerElement);
    containerElement.onwheel = ev => (ev.ctrlKey ? ev.preventDefault() : true);
  }

  protected override onBeforeShow(containerElement: HTMLElement, root: Readonly<GModelRoot>, ...contextElementIds: string[]): void {
    super.onBeforeShow(containerElement, root, ...contextElementIds);
    this.toDisposeOnHide.push(this.selectionService.onSelectionChanged(() => this.selectionChanged()));
  }

  override hide() {
    super.hide();
    this.toDisposeOnHide.dispose();
  }

  protected render(): React.ReactNode {
    const left = [DefaultSelectButton(), MarqueeToolButton(), ...this.getProvidedToolBarButtons(ToolBarButtonLocation.Left)];
    const middle = this.getProvidedToolBarButtons(ToolBarButtonLocation.Middle);
    const right = this.getProvidedToolBarButtons(ToolBarButtonLocation.Right);
    const activeButtonId = this.lastButtonClickEvent?.source.id ?? DefaultSelectButton().id;
    return (
      <Toolbar className='tool-bar-header'>
        <Flex className='left-buttons'>
          <Flex gap={1}>{left.map(btn => this.renderToolbarButton(btn, activeButtonId))}</Flex>
          {!this.editorContext.isReadonly && (
            <UndoRedoButtons actionDispatcher={this.actionDispatcher} modelRoot={this.editorContext.modelRoot} />
          )}
        </Flex>
        <Flex className='middle-buttons' gap={3}>
          {middle.map(btn => this.renderToolbarButton(btn, activeButtonId))}
        </Flex>
        <Flex className='right-buttons' gap={1}>
          {right.map(btn => this.renderToolbarButton(btn, activeButtonId))}
        </Flex>

        {/* Dynamic popover for menu items and options */}
        <Popover
          modal={false}
          open={this.activeMenuAction !== undefined}
          onOpenChange={(open, event) => {
            const anchor = this.lastMenuButtonClickEvent?.reference;
            const target = event.event.target;
            const relatedTarget = event.event instanceof FocusEvent ? event.event.relatedTarget : undefined;
            const focusOnAnchor = anchor && [target, relatedTarget].some(node => node instanceof Node && anchor.contains(node));
            if (!open && event.reason !== 'escape-key' && focusOnAnchor) return;
            if (!open) this.closeMenu();
          }}
        >
          {this.activeMenuAction && ShowToolBarMenuAction.is(this.activeMenuAction) && (
            <PopoverContent
              className={'tool-bar-menu'}
              sideOffset={8}
              collisionPadding={4}
              finalFocus={() => this.restoreFocusOnDiagram()}
              anchor={this.lastMenuButtonClickEvent?.reference}
              ref={ref => ref?.parentElement?.querySelector('input')?.focus()}
            >
              <PopoverArrow />
              <ToolBarPaletteMenu
                onSelect={() => this.closeMenu()}
                action={this.activeMenuAction}
                actionDispatcher={this.actionDispatcher}
              />
            </PopoverContent>
          )}
          {this.activeMenuAction && ShowToolBarOptionsMenuAction.is(this.activeMenuAction) && (
            <ToolBarOptions
              action={this.activeMenuAction}
              actionDispatcher={this.actionDispatcher}
              restoreFocus={() => this.restoreFocusOnDiagram()}
              anchor={this.lastMenuButtonClickEvent?.reference}
            />
          )}
        </Popover>
      </Toolbar>
    );
  }

  protected getProvidedToolBarButtons(location: ToolBarButtonLocation): ToolBarButton[] {
    return this.toolBarButtonProvider
      .map(provider => provider.button())
      .filter(isNotUndefined)
      .filter(button => button.location === location)
      .filter(button => !this.editorContext.isReadonly || button.readonly)
      .sort(compareButtons);
  }

  protected renderToolbarButton(button: ToolBarButton, activeButtonId: string): React.ReactNode {
    return (
      <ToolBarButtonComponent
        key={button.id}
        button={button}
        isActive={activeButtonId === button.id}
        onClick={evt => this.handleToolbarButtonClicked({ source: button, reference: evt.currentTarget })}
      />
    );
  }

  protected handleToolbarButtonClicked(evt: ToolBarButtonClickEvent): void {
    if (evt.source.switchFocus) {
      this.changeActiveButton(evt);
    }
    const action = evt.source.action();
    if (ShowToolBarMenuAction.is(action)) {
      void this.toggleToolBarMenu(action);
    } else if (ShowToolBarOptionsMenuAction.is(action)) {
      this.toggleOptionsMenu(action);
    } else {
      this.actionDispatcher.dispatch(action);
    }
  }

  handle(action: Action) {
    if (EnableToolPaletteAction.is(action)) {
      return SetUIExtensionVisibilityAction.create({ extensionId: ToolBar.ID, visible: true });
    }
    if (EnableDefaultToolsAction.is(action)) {
      this.changeActiveButton();
      this.restoreFocus();
    }
    if (ShowToolBarOptionsMenuAction.is(action)) {
      this.toggleOptionsMenu(action);
    }
    if (ShowToolBarMenuAction.is(action)) {
      this.toggleToolBarMenu(action);
    }
    if (UpdatePaletteItems.is(action)) {
      if (this.containerElement) {
        this.update();
      }
    }
    return;
  }

  async toggleToolBarMenu(action: ShowToolBarMenuAction): Promise<void> {
    if (action.id !== this.activeMenuAction?.id) {
      this.activeMenuAction = action;
      this.update();
    } else {
      this.closeMenu();
    }
  }

  toggleOptionsMenu(action: ShowToolBarOptionsMenuAction): void {
    if (action.id !== this.activeMenuAction?.id) {
      this.activeMenuAction = action;
      this.update();
    } else {
      this.closeMenu();
    }
  }

  private closeMenu(): void {
    this.lastButtonClickEvent = undefined;
    this.activeMenuAction = undefined;
    this.update();
  }

  restoreFocusOnDiagram(): void {
    document.getElementById(this.options.baseDiv)?.querySelector<HTMLDivElement>('div[tabindex]')?.focus();
  }

  changeActiveButton(evt?: ToolBarButtonClickEvent): void {
    if (this.lastButtonClickEvent === undefined || this.lastButtonClickEvent?.reference !== evt?.reference) {
      this.closeMenu();
    }
    this.lastButtonClickEvent = evt;
    this.lastMenuButtonClickEvent = evt;
    this.update();
  }

  editModeChanged(): void {
    if (this.isContainerVisible()) {
      this.changeActiveButton();
    }
  }

  selectionChanged(): void {
    // placeholder
  }

  disable(): void {
    this.toDisposeOnDisable.dispose();
  }
}

@injectable()
export class ToolBarFocusMouseListener extends MouseListener {
  constructor(@inject(ToolBar) private readonly toolBar: ToolBar) {
    super();
  }

  override mouseDown(): Action[] {
    this.toolBar.changeActiveButton();
    return [];
  }
}
