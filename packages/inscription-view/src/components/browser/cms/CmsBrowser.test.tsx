import { BrowsersView } from '@axonivy/ui-components';
import { TableUtil, customRender, screen, userEvent } from 'test-utils';
import { describe, expect, test } from 'vitest';
import type { BrowserValue } from '../useBrowser';
import { useCmsBrowser } from './CmsBrowser';

const Browser = (props: { location: string; accept: (value: BrowserValue) => void }) => {
  const browser = useCmsBrowser(props.location);
  return <BrowsersView browsers={[browser]} apply={(_, value) => value && props.accept(value)} />;
};

describe('CmsBrowser', () => {
  function renderBrowser(options?: { location?: string; accept?: (value: BrowserValue) => void; readonly?: boolean }) {
    customRender(<Browser location={options?.location ?? 'something'} accept={options?.accept ?? (() => {})} />, {
      wrapperProps: {
        editor: { readonly: options?.readonly ?? false },
        meta: {
          contentObject: [
            {
              name: 'Folder',
              fullPath: '/Folder',
              type: 'FOLDER',
              values: {},
              children: []
            },
            {
              name: 'Macro',
              fullPath: '/Macro',
              type: 'STRING',
              values: {
                en: '<%=ivy.html.get("in.date")%> <%=ivy.cms.co("/ProcessPages/test/Panel1")%>'
              },
              children: []
            },
            {
              name: 'CoolFile',
              fullPath: '/CoolFile',
              type: 'FILE',
              values: {},
              children: []
            }
          ]
        }
      }
    });
  }

  test('render', async () => {
    renderBrowser();
    await TableUtil.assertRowCount(3);
  });

  test('allows adding a CMS entry under a selected folder in editable mode', async () => {
    renderBrowser();
    const addButton = screen.getByRole('button', { name: 'Add new CMS entry' });
    expect(addButton).toBeDisabled();
    await userEvent.click(await screen.findByText('Folder'));
    expect(addButton).toBeEnabled();
  });

  test('hides the add action in read-only mode', () => {
    renderBrowser({ readonly: true });
    expect(screen.queryByRole('button', { name: 'Add new CMS entry' })).not.toBeInTheDocument();
  });

  test('accept', async () => {
    let data = '';
    renderBrowser({ accept: value => (data = value.value) });
    await userEvent.click(await screen.findByText('Macro'));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(data).toEqual('ivy.cms.co("/Macro")');
  });

  test('file', async () => {
    let data = '';
    renderBrowser({ accept: value => (data = value.value) });
    await userEvent.click(await screen.findByText('CoolFile'));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(data).toEqual('ivy.cms.cr("/CoolFile")');
  });

  test('file in mail attachments', async () => {
    let data = '';
    renderBrowser({ accept: value => (data = value.value), location: 'attachments' });
    await userEvent.click(await screen.findByText('CoolFile'));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(data).toEqual('ivy.cm.findObject("/CoolFile")');
  });
  test('file in mail content', async () => {
    let data = '';
    renderBrowser({ accept: value => (data = value.value), location: 'message' });
    await userEvent.click(await screen.findByText('CoolFile'));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(data).toEqual('ivy.cms.co("/CoolFile")');
  });
});
