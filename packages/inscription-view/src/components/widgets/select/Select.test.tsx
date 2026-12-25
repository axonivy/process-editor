import { customRender, screen, userEvent } from 'test-utils';
import { describe, expect, test } from 'vitest';
import type { SelectItem } from './Select';
import { Select } from './Select';

describe('Select', () => {
  const items: SelectItem[] = [
    { label: 'label', value: 'value' },
    { label: 'test', value: 'bla' }
  ];

  function renderSelect(): {
    data: () => SelectItem;
    rerender: () => void;
  } {
    let value = items[0]!;
    const view = customRender(<Select items={items} value={items[0]} onChange={(change: SelectItem) => (value = change)} />);
    return {
      data: () => value,
      rerender: () => view.rerender(<Select items={items} value={value} onChange={(change: SelectItem) => (value = change)} />)
    };
  }

  test('select will render', async () => {
    renderSelect();
    const select = screen.getByRole('combobox');
    expect(select).toHaveTextContent('label');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await userEvent.click(select);
    expect(select).toHaveTextContent('label');
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    expect(await screen.findAllByRole('option')).toHaveLength(2);
    expect(screen.getByRole('option', { name: 'label' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('option', { name: 'test' })).toHaveAttribute('aria-selected', 'false');

    await userEvent.keyboard('{Escape}');
    expect(select).toHaveTextContent('label');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  test('select can change value', async () => {
    const view = renderSelect();
    const select = screen.getByRole('combobox');
    expect(select).toHaveTextContent(/label/);
    expect(view.data().value).toEqual('value');

    await userEvent.click(select);
    expect(await screen.findAllByRole('option')).toHaveLength(2);
    await userEvent.click(screen.getByRole('option', { name: 'test' }));
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    view.rerender();
    expect(select).toHaveTextContent(/test/);
    expect(view.data().value).toEqual('bla');
  });

  test('select can be opened and closed with keyboard', async () => {
    const user = userEvent.setup();
    renderSelect();
    const select = screen.getByRole('combobox');
    await user.tab();
    expect(select).toHaveFocus();
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await user.keyboard('{Enter}');
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  test('select support readonly mode', () => {
    customRender(<Select items={items} value={items[0]} onChange={() => {}} disabled={true} />);
    expect(screen.getByRole('combobox')).toBeDisabled();
  });

  test('select support readonly mode', () => {
    customRender(<Select items={items} value={items[0]} onChange={() => {}} />, {
      wrapperProps: { editor: { readonly: true } }
    });
    expect(screen.getByRole('combobox')).toBeDisabled();
  });
});
