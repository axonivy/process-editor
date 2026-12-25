import type { ConfigurationData, InscriptionActionArgs, ValidationResult } from '@axonivy/process-editor-inscription-protocol';
import type { DeepPartial } from 'test-utils';
import { customRender, customRenderHook, screen, userEvent } from 'test-utils';
import { describe, expect, test, vi } from 'vitest';
import type { PartStateFlag } from '../../../editors/part/usePart';
import { useConfigurationPart } from './ConfigurationPart';

const Part = () => {
  const part = useConfigurationPart();
  return <>{part.content}</>;
};

describe('ConfigurationPart', () => {
  function renderPart(data?: DeepPartial<ConfigurationData>, action?: (args: InscriptionActionArgs) => void) {
    customRender(<Part />, {
      wrapperProps: {
        data: data && { config: data },
        action,
        meta: {
          groups: [
            {
              name: 'Configuration',
              widgets: [
                {
                  configKey: 'directory',
                  multiline: false,
                  widgetType: 'MACRO',
                  label: 'Directory',
                  help: 'Path of directory to scan'
                },
                {
                  configKey: 'language',
                  help: 'Choose a language',
                  label: 'Language',
                  items: [
                    { id: 'en', label: 'English', icon: '🇬🇧', description: 'English language' },
                    { id: 'de', label: 'German', icon: '', description: 'German language' }
                  ],
                  widgetType: 'SELECT',
                  action: { command: 'refreshLanguages', icon: 'Refresh', label: 'Refresh languages' }
                },
                { text: 'Multiline-Text', multiline: true, widgetType: 'TEXT' }
              ]
            }
          ]
        }
      }
    });
  }

  test('empty data', async () => {
    customRender(<Part />);
    expect(screen.getByTitle('No configuration needed')).toBeInTheDocument();
  });

  test('full data', async () => {
    renderPart({
      userConfig: { directory: '/tmp/myDir' }
    });
    await screen.findByText('Directory');
    expect(screen.getByTestId('code-editor')).toHaveValue('/tmp/myDir');
  });

  test('single-select configuration', async () => {
    renderPart({ userConfig: { language: 'en' } });

    const select = await screen.findByRole('combobox');
    expect(screen.getByText('Language')).toBeInTheDocument();
    expect(screen.getByText('Choose a language')).toBeInTheDocument();
    expect(select).toHaveTextContent('English');
    await userEvent.click(select);
    expect(await screen.findByRole('option', { name: /German.*German language/ })).toBeInTheDocument();
  });

  test('widget action', async () => {
    const action = vi.fn<(args: InscriptionActionArgs) => void>();
    renderPart(undefined, action);

    await userEvent.click(await screen.findByRole('button', { name: 'Refresh languages' }));
    expect(action).toHaveBeenCalledWith(expect.objectContaining({ actionId: 'runAction', payload: 'refreshLanguages' }));
  });

  function assertState(expectedState: PartStateFlag, data?: DeepPartial<ConfigurationData>, validation?: ValidationResult) {
    const { result } = customRenderHook(() => useConfigurationPart(), {
      wrapperProps: { data: data && { config: data }, validations: validation && [validation] }
    });
    expect(result.current.state.state).toEqual(expectedState);
  }

  test('configured', async () => {
    assertState(undefined);
    assertState('configured', {
      userConfig: { directory: '/tmp/myDir' }
    });
  });
});
