import type { ConfigurationData, Macro, MultiSelect, Script, Select, Text, Widget } from '@axonivy/process-editor-inscription-protocol';
import { IVY_SCRIPT_TYPES } from '@axonivy/process-editor-inscription-protocol';
import { BasicField, Button, Field, Message } from '@axonivy/ui-components';
import { IvyIcons } from '@axonivy/ui-icons';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useAction } from '../../../../context/useAction';
import { useEditorContext } from '../../../../context/useEditorContext';
import { useMeta } from '../../../../context/useMeta';
import { useValidations } from '../../../../context/useValidation';
import { usePartState, type PartProps } from '../../../editors/part/usePart';
import { MacroArea } from '../../../widgets/code-editor/MacroArea';
import { MacroInput } from '../../../widgets/code-editor/MacroInput';
import { ScriptInput } from '../../../widgets/code-editor/ScriptInput';
import { MultiSelectWidget } from '../../../widgets/multi-select/MultiSelectWidget';
import { ProgramSelectWidget } from '../../../widgets/select/ProgramSelectWidget';
import { PathCollapsible } from '../../common/path/PathCollapsible';
import './Configuration.css';
import { useConfigurationData } from './useConfigurationData';

export function useConfigurationPart(): PartProps {
  const { t } = useTranslation();
  const { config, defaultConfig } = useConfigurationData();
  const compareData = (data: ConfigurationData) => [data.userConfig];
  const validation = useValidations(['userConfig']);
  const state = usePartState(compareData(defaultConfig), compareData(config), validation);
  return {
    id: 'Configuration',
    name: t('part.program.configuration.title'),
    state,
    content: <ConfigurationPart />,
    icon: IvyIcons.Configuration
  };
}

const ConfigurationPart = () => {
  const { t } = useTranslation();
  const { config } = useConfigurationData();
  const { context } = useEditorContext();
  const editorItems = useMeta('meta/program/editor', { context, type: config.javaClass }, []).data;

  return (
    <>
      {editorItems.length === 0 ? (
        <PathCollapsible label={t('part.program.configuration.title')} defaultOpen={true} path={'userConfig'}>
          <Message message='No configuration needed' variant='info' />
        </PathCollapsible>
      ) : (
        editorItems.map((group, index) => (
          <PathCollapsible label={group.name} defaultOpen={index === 0} path={'userConfig'} key={group.name}>
            {group.widgets.map((widget, wIndex) => (
              // eslint-disable-next-line @eslint-react/no-array-index-key
              <Widget widget={widget} key={wIndex} />
            ))}
          </PathCollapsible>
        ))
      )}
    </>
  );
};

const Widget = ({ widget }: { widget: Widget }) => {
  const { config, updateUserConfig } = useConfigurationData();
  if (isText(widget)) {
    let message: ReactNode = widget.text;

    if (widget.multiline) {
      const sentences = widget.text.split('\n');
      message = (
        <div className='info-text'>
          {sentences.map((sentence, index) => (
            // eslint-disable-next-line @eslint-react/no-array-index-key
            <p key={index}>{sentence?.length > 0 ? sentence : ' '}</p>
          ))}
        </div>
      );
    }
    return (
      <Field className='configuration-widget'>
        <div className='info-text'>{message}</div>
      </Field>
    );
  }
  if (isScript(widget)) {
    const typeToUse = widget.requiredType || IVY_SCRIPT_TYPES.STRING;
    return (
      <ProgramInputWidget widget={widget}>
        <ScriptInput
          type={typeToUse}
          value={config.userConfig[widget.configKey] ?? ''}
          aria-label={widget.configKey}
          onChange={change => updateUserConfig(widget.configKey, change)}
          browsers={['attr', 'func', 'type', 'cms']}
        />
      </ProgramInputWidget>
    );
  }
  if (isMacro(widget)) {
    if (widget.multiline) {
      return (
        <ProgramInputWidget widget={widget}>
          <MacroArea
            value={config.userConfig[widget.configKey] ?? ''}
            aria-label={widget.configKey}
            minHeight={90}
            onChange={change => updateUserConfig(widget.configKey, change)}
            browsers={['attr', 'func', 'cms']}
          />
        </ProgramInputWidget>
      );
    }
    return (
      <ProgramInputWidget widget={widget}>
        <MacroInput
          value={config.userConfig[widget.configKey] ?? ''}
          aria-label={widget.configKey}
          onChange={change => updateUserConfig(widget.configKey, change)}
          browsers={['attr', 'func', 'cms']}
        />
      </ProgramInputWidget>
    );
  }
  if (isMultiSelect(widget)) {
    const selectedValue = config.userConfig[widget.configKey] ?? '';
    const value = typeof selectedValue === 'string' && selectedValue.length > 0 ? selectedValue.split(',').map(v => v.trim()) : [];
    return (
      <ProgramInputWidget widget={widget}>
        <MultiSelectWidget
          value={value}
          onChange={change => updateUserConfig(widget.configKey, change.join(', '))}
          items={widget.items}
          configKey={widget.configKey}
        />
      </ProgramInputWidget>
    );
  }
  if (isSelect(widget)) {
    return (
      <ProgramInputWidget widget={widget}>
        <ProgramSelectWidget
          value={typeof config.userConfig[widget.configKey] === 'string' ? (config.userConfig[widget.configKey] as string) : ''}
          onChange={change => updateUserConfig(widget.configKey, change)}
          items={widget.items}
          configKey={widget.configKey}
        />
      </ProgramInputWidget>
    );
  }
  return null;
};

const ProgramInputWidget = ({
  widget,
  children
}: {
  widget: ScriptWidget | MacroWidget | MultiSelectWidgetType | SelectWidgetType;
  children: ReactNode;
}) => {
  const runAction = useAction('runAction');
  const action = widget.action;
  return (
    <BasicField
      className='configuration-widget'
      label={widget.label}
      control={
        action ? (
          <Button icon={action.icon as IvyIcons} onClick={() => runAction(action.command)} title={action.label} aria-label={action.label} />
        ) : undefined
      }
    >
      {children}
      {widget.help && <Message message={widget.help} variant='info' />}
    </BasicField>
  );
};

type TextWidget = Text & { widgetType: 'TEXT' };
type ScriptWidget = Script & { widgetType: 'SCRIPT' };
type MacroWidget = Macro & { widgetType: 'MACRO' };
type MultiSelectWidgetType = MultiSelect & { widgetType: 'MULTI_SELECT' };
type SelectWidgetType = Select & { widgetType: 'SELECT' };

function isText(object: Widget): object is TextWidget {
  return object.widgetType === 'TEXT';
}

function isScript(object: Widget): object is ScriptWidget {
  return object.widgetType === 'SCRIPT';
}

function isMacro(object: Widget): object is MacroWidget {
  return object.widgetType === 'MACRO';
}

function isMultiSelect(object: Widget): object is MultiSelectWidgetType {
  return object.widgetType === 'MULTI_SELECT';
}

function isSelect(object: Widget): object is SelectWidgetType {
  return object.widgetType === 'SELECT';
}
