import type { Page } from '@playwright/test';
import { expect, test } from '@playwright/test';
import { ProcessEditor, resetEngine, runProcess } from '../../page-objects/editor/process-editor';
import { cmdCtrl } from '../../page-objects/editor/test-helper';

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
});

test('process editor', async ({ page }) => {
  await ProcessEditor.openProcess(page, { file: 'process/quickstart.p.json' });
  await screenshot(page, 'process-editor.png', { height: 350 });
});

test('outline', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/quickstart.p.json' });
  const inscription = await editor.toggleInscription();
  await inscription.toggleOutline();
  await screenshot(page, 'process-outline.png', { width: 900, height: 350 });
});

test('warning', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/warning.p.json' });
  await editor.element('dialogCall').expectHasWarning();
  await screenshot(page, 'process-editor-problem.png', { height: 250 });
});

test('swimlanes', async ({ page }) => {
  await ProcessEditor.openProcess(page, { file: 'process/screenshot/swimlanes.p.json', waitFor: '.pool' });
  await screenshot(page, 'swimlanes.png');
});

test('extensions', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/quickstart.p.json' });
  const menu = await editor.toolbar().openElementPalette('extensions');
  await menu.expectVisible();
  await expect(menu.searchInput()).toBeVisible();
  for (const img of await menu.locator().locator('img').all()) {
    await expect(img).toHaveJSProperty('complete', true);
    await expect(img).not.toHaveJSProperty('naturalWidth', 0);
  }
  await screenshot(page, 'extensions.png');
});

test('history', async ({ page, context }) => {
  await resetEngine();
  const editor = await ProcessEditor.openProcess(page, { file: 'process/quickstart.p.json' });
  await runProcess(editor, context);
  const dialog = editor.elementByPid('148655DDB7BB6588-f3');
  const history = await dialog.showHistory();
  await expect(history.title).toHaveText(`History of '148655DDB7BB6588-f3'`);
  await expect(history.table).toContainText('HTTP GET quickstart.p.json/start.ivp');
  await expect(history.table).toContainText('in = Data');
  await expect(history.table).toContainText('price = null');
  await screenshot(page, 'history.png');
});

test('connector-process', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/market/erp.p.json', waitFor: '.start\\:callSubStart' });
  const subStart = editor.element('start:callSubStart');
  const inscription = await subStart.inscribe();
  await expect(subStart.locator().getByRole('img').first()).toHaveAttribute('src', /.+user.png/);
  const start = inscription.inscriptionTab('Start');
  await start.open();
  await start.section('Mapping').close();
  await start.section('Input parameters').open();
  await screenshot(page, 'connector-process.png', { height: 400 });
});

test('connector-user', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/market/UserEnroll.p.json' });
  const subCall = editor.element('subProcessCall');
  const inscription = await subCall.inscribe();
  const img = subCall.locator().getByRole('img').first();
  await expect(img).toHaveJSProperty('complete', true);
  await expect(img).not.toHaveJSProperty('naturalWidth', 0);
  const process = inscription.inscriptionTab('Process');
  await process.open();
  await screenshot(page, 'connector-user.png', { height: 400 });
});

test('workflow-simple', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/workflow/simple.p.json' });
  await screenshotGraph(editor, 'workflow-simple.png');
});

test('workflow-timeout', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/workflow/timeout.p.json' });
  await editor.multiSelect([editor.element('start:requestStart'), editor.element('dialogCall')], cmdCtrl());
  await screenshotGraph(editor, 'workflow-timeout.png', true);
});

test('workflow-taskSwitch', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/workflow/withTaskSwitch.p.json' });
  await screenshotGraph(editor, 'workflow-taskSwitch.png');
});

test('workflow-taskSwitchDetail', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/workflow/withTaskSwitchDetail.p.json' });
  await screenshotGraph(editor, 'workflow-taskSwitchDetail.png');
});

test('workflow-taskSessionTimeout', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/workflow/taskSessionTimeout.p.json' });
  await screenshotGraph(editor, 'workflow-taskSessionTimeout.png');
});

test('workflow-userTask', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/workflow/userTask.p.json' });
  await screenshotGraph(editor, 'workflow-userTask.png');
});

test('workflow-signalBoundary', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/workflow/signalBoundary.p.json' });
  await screenshotGraph(editor, 'workflow-signalBoundary.png');
});

test('workflow-casemap', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/workflow/casemap.p.json' });
  await screenshotGraph(editor, 'workflow-casemap.png');
});

test('acm-trigger', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/acm/enrich.p.json' });
  await screenshotGraph(editor, 'acm-trigger.png');
});

test('acm-signal', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/acm/signal.p.json' });
  await screenshotGraph(editor, 'acm-signal.png');
});

test('acm-userTaskSignal', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/acm/userTaskBoundary.p.json' });
  await screenshotGraph(editor, 'acm-userTaskSignal.png');
});

test('acm-signalBoundary', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/acm/signal.p.json' });
  await editor.viewport().triggerFitToScreen();
  await editor.multiSelect(
    [
      editor.elementByPid('1A2A373E229AEC1E-f20'),
      editor.elementByPid('1A2A373E229AEC1E-f22'),
      editor.elementByPid('1A2A373E229AEC1E-f23'),
      editor.elementByPid('1A2A373E229AEC1E-f26'),
      editor.elementByPid('1A2A373E229AEC1E-f27'),
      editor.elementByPid('1A2A373E229AEC1E-f29')
    ],
    cmdCtrl()
  );
  await screenshotGraph(editor, 'acm-signalBoundary.png');
});

test('acm-signalAbortTask', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/acm/signalAbortTask.p.json' });
  await screenshotGraph(editor, 'acm-signalAbortTask.png');
});

test('acm-signalStart', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, {
    file: 'process/screenshot/acm/signalStart.p.json',
    waitFor: '.start\\:signalStartEvent'
  });
  await screenshotGraph(editor, 'acm-signalStart.png');
});

test('testing-invoice', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/testing/invoice.p.json' });
  await screenshotGraph(editor, 'testing-invoice.png');
});

test('errorhandling-throw-error-end-event', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/errorhandling/throwErrorEndEvent.p.json' });
  await screenshotGraph(editor, 'errorhandling-throw-error-end-event.png');
});

test('errorhandling-rethrow-error', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, {
    file: 'process/screenshot/errorhandling/rethrowError.p.json',
    waitFor: '.start\\:callSubStart'
  });
  await screenshotGraph(editor, 'errorhandling-rethrow-error.png');
});

test('errorhandling-html-error', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/errorhandling/htmlError.p.json' });
  await screenshotGraph(editor, 'errorhandling-html-error.png');
});

test('errorhandling-error-boundary-flight', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/errorhandling/errorBoundaryFlight.p.json' });
  await screenshotGraph(editor, 'errorhandling-error-boundary-flight.png');
});

test('errorhandling-error-start', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, {
    file: 'process/screenshot/errorhandling/errorStart.p.json',
    waitFor: '.start\\:callSubStart'
  });
  await screenshotGraph(editor, 'errorhandling-error-start.png');
});

test('errorhandling-error-loop', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/errorhandling/errorLoop.p.json' });
  await editor.viewport().triggerFitToScreen();
  await editor.multiSelect([editor.elementByPid('1A2C65FCBA8914AF-f3')], cmdCtrl());
  await editor.resetSelection();
  await screenshotGraph(editor, 'errorhandling-error-loop.png');
});

test('errorhandling-callincall', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, { file: 'process/screenshot/errorhandling/errorLoopCallInCall.p.json' });
  await screenshotGraph(editor, 'errorhandling-callincall.png');
});

test('errorhandling-callincall1', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, {
    file: 'process/screenshot/errorhandling/errorLoopCallInCall1.p.json',
    waitFor: '.start\\:callSubStart'
  });
  await screenshotGraph(editor, 'errorhandling-callincall1.png');
});

test('errorhandling-callincall2', async ({ page }) => {
  const editor = await ProcessEditor.openProcess(page, {
    file: 'process/screenshot/errorhandling/errorLoopCallInCall2.p.json',
    waitFor: '.start\\:callSubStart'
  });
  await screenshotGraph(editor, 'errorhandling-callincall2.png');
});

async function screenshot(page: Page, name: string, size?: { width?: number; height?: number }) {
  await page.setViewportSize({ width: size?.width ?? 700, height: size?.height ?? 550 });
  const dir = process.env.SCREENSHOT_DIR ?? './target';
  const buffer = await page.screenshot({ path: `${dir}/screenshots/${name}`, animations: 'disabled' });
  expect(buffer.byteLength).toBeGreaterThan(3000);
}

async function screenshotGraph(editor: ProcessEditor, name: string, resetSelection?: boolean) {
  const viewport = editor.viewport();
  await viewport.triggerFitToScreen();
  if (resetSelection) {
    await editor.resetSelection();
  }
  const dir = process.env.SCREENSHOT_DIR ?? './target';
  const buffer = await editor.graph.screenshot({ path: `${dir}/screenshots/${name}`, animations: 'disabled' });
  expect(buffer.byteLength).toBeGreaterThan(3000);
}
