import { BrowsersView } from '@axonivy/ui-components';
import { TableUtil, customRender } from 'test-utils';
import { describe, test } from 'vitest';
import { useTableColBrowser } from './TableColBrowser';

const Browser = () => {
  const browser = useTableColBrowser();
  return <BrowsersView browsers={[browser]} apply={() => {}} />;
};

describe('TableColBrowser', () => {
  test('can render outside a query configuration', async () => {
    customRender(<Browser />, { wrapperProps: {} });
    await TableUtil.assertRowCount(1);
  });

  test('select can be undefined', async () => {
    customRender(<Browser />, {
      wrapperProps: { data: { config: { query: { sql: { stmt: 'hi', select: undefined } } } } }
    });
    await TableUtil.assertRowCount(1);
  });
});
