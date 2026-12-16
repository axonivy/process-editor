import { IvyIcons } from '@axonivy/ui-icons';
import { cleanup, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, expect, test } from 'vitest';
import { QuickActionGroup } from './QuickActionGroup';

afterEach(cleanup);

test('does not render a hidden quick action', () => {
  render(
    <QuickActionGroup
      quickActions={[
        {
          icon: IvyIcons.Play,
          title: 'Create Node',
          location: 'Hidden',
          sorting: 'A',
          action: { kind: 'test' }
        }
      ]}
      location='Left'
      onQuickActionClick={() => undefined}
    />
  );

  expect(screen.queryByRole('button')).toBeNull();
});
