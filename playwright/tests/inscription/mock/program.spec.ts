import { expect, test } from '@playwright/test';
import { openMockInscription } from '../../page-objects/inscription/inscription-view';

test.describe('ProgramInterface', () => {
  test('Widget variants', async ({ page }) => {
    const inscriptionView = await openMockInscription(page, { type: 'ProgramInterface' });
    const configs = inscriptionView.inscriptionTab('Configuration');
    await configs.open();

    const query = configs.macroArea('User');
    await query.expectValue('Help me, my computer is beeping with in.error .');

    const system = configs.macroInput('System');
    await system.expectValue('You are a polite and helpful Support Agent trying to achieve in.goal ');

    await configs.section('Model').open();
    const primaryTool = configs.select({ label: 'Primary tool' });
    await primaryTool.expectValue(/Balanced/);
    const actionDialogPromise = page.waitForEvent('dialog').then(async dialog => {
      const message = dialog.message();
      await dialog.accept();
      return message;
    });
    await page.getByRole('button', { name: 'Refresh tools' }).click();
    const actionMessage = await actionDialogPromise;
    expect(actionMessage).toContain('actionId: runAction');
    expect(actionMessage).toContain('refreshTools');
    await primaryTool.choose('Precise - Prioritizes exact calculations');
    await primaryTool.expectValue(/Precise/);

    await configs.section('Output').open();
    const returnType = configs.scriptInput('Return type');
    await returnType.expectValue('com.axonivy.utils.ai.SupportTicket.class');
  });
});
