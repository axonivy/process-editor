// http://localhost:3000/?server=localhost:8080/~Developer-inscription-test-project&app=Developer-inscription-test-project&project=inscription-test-project&file=process/AllElements/Inscribed/AllElementsInscribedProcess.p.json
import { test } from '@playwright/test';
import { ProcessEditor } from '../../page-objects/editor/process-editor';
import { Inscription } from '../../page-objects/inscription/inscription-view';

test('codeActions', async ({ page }) => {
  const processEditor = await ProcessEditor.openProcess(page, { file: 'process/scriptCodeActions.p.json' });
  const element = processEditor.elementByPid('1A2374515D6DBFC9-f3');
  await element.inscribe();
  await element.expectHasWarning();
  const inscription = new Inscription(page);

  const tab = inscription.inscriptionTab('Output');
  await tab.open();
  const scriptArea = tab.scriptArea();
  await scriptArea.triggerQuickFixes();
  await scriptArea.expectQuickFixesContain('Suppress deprecation warning');
  await scriptArea.expectQuickFixesContain('Suppress deprecation warning in entire code');
  await scriptArea.executeQuickFix('Suppress deprecation warning');
  await scriptArea.triggerQuickFixes({ available: false });
});
