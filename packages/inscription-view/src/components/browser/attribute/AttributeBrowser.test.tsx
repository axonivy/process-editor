import type { VariableInfo } from '@axonivy/process-editor-inscription-protocol';
import { BrowsersView } from '@axonivy/ui-components';
import { TableUtil, customRender, screen, userEvent } from 'test-utils';
import { describe, expect, test } from 'vitest';
import type { BrowserValue } from '../useBrowser';
import { useAttributeBrowser } from './AttributeBrowser';

const TYPES = {
  'mock.Test': [
    {
      attribute: 'bla',
      type: 'Boolean',
      simpleType: 'Boolean',
      description: ''
    },
    {
      attribute: 'user',
      type: 'workflow.humantask.User',
      simpleType: 'User',
      description: ''
    }
  ],
  'workflow.humantask.User': [
    {
      attribute: 'email',
      type: 'String',
      simpleType: 'String',
      description: ''
    },
    {
      attribute: 'fullName',
      type: 'String',
      simpleType: 'String',
      description: ''
    },
    {
      attribute: 'role',
      type: 'String',
      simpleType: 'String',
      description: ''
    }
  ]
};

const IN_VAR_INFO: VariableInfo = {
  variables: [
    {
      attribute: 'in',
      type: 'mock.Test',
      simpleType: 'Test',
      description: ''
    }
  ],
  types: TYPES
};

const OUT_VAR_INFO: VariableInfo = {
  variables: [
    {
      attribute: 'out',
      type: 'mock.Test',
      simpleType: 'Test',
      description: ''
    }
  ],
  types: TYPES
};

const Browser = (props: { location: string; accept: (value: BrowserValue) => void }) => {
  const browser = useAttributeBrowser(props.location);
  return <BrowsersView browsers={[browser]} apply={(_, value) => value && props.accept(value)} />;
};

describe('AttributeBrowser', () => {
  function renderBrowser(options?: { location?: string; accept?: (value: BrowserValue) => void }) {
    customRender(<Browser location={options?.location ?? 'something'} accept={options?.accept ?? (() => {})} />, {
      wrapperProps: { meta: { inScripting: IN_VAR_INFO, outScripting: OUT_VAR_INFO } }
    });
  }

  test('render', async () => {
    renderBrowser();
    await TableUtil.assertRowCount(6);
  });

  test('render code location', async () => {
    renderBrowser({ location: 'something.code' });
    await TableUtil.assertRowCount(12);
  });

  test('accept', async () => {
    let data = '';
    renderBrowser({ accept: value => (data = value.value) });
    await userEvent.click(await screen.findByText('user'));
    await userEvent.click(screen.getByRole('button', { name: 'Apply' }));
    expect(data).toEqual('in.user');
  });
});
