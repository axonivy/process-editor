/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-explicit-any */
// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import { useField } from '@axonivy/ui-components';
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => cleanup());

// JSDOM does not calculate layout. Base UI hides anchored popups when the anchor has no rect,
// so provide a minimal visible rect for select triggers and tag anchors in unit tests.
const getBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;
vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
  if (this.getAttribute('role') === 'combobox' || this.classList.contains('tag')) {
    return new DOMRect(0, 0, 100, 32);
  }
  return getBoundingClientRect.call(this);
});

//@ts-ignore
global.IntersectionObserver = class IntersectionObserver {
  observe() {
    return null;
  }
  disconnect() {
    return null;
  }
  unobserve() {
    return null;
  }
};

//@ts-ignore
global.ResizeObserver = class ResizeObserver {
  [x: string]: any;
  constructor(cb: any) {
    this.cb = cb;
  }
  observe() {
    this.cb([{ borderBoxSize: { inlineSize: 0, blockSize: 0 } }]);
  }
  unobserve() {}
  disconnect() {}
};

const CodeEditorMock = ({ id, value, onChange }: { id: string; value: string; onChange: (value: string) => void }) => {
  const { inputProps } = useField();
  return <input data-testid='code-editor' {...inputProps} id={id} value={value} onChange={e => onChange(e.target.value)} />;
};

vi.mock('../components/widgets/code-editor/ScriptArea', () => ({ __esModule: true, ScriptArea: CodeEditorMock }));
vi.mock('../components/widgets/code-editor/ScriptInput', () => ({ __esModule: true, ScriptInput: CodeEditorMock }));
vi.mock('../components/widgets/code-editor/MacroArea', () => ({ __esModule: true, MacroArea: CodeEditorMock }));
vi.mock('../components/widgets/code-editor/MacroInput', () => ({ __esModule: true, MacroInput: CodeEditorMock }));
vi.mock('../components/widgets/code-editor/SingleLineCodeEditor', () => ({ __esModule: true, SingleLineCodeEditor: CodeEditorMock }));
vi.mock('../components/browser/MaximizedCodeEditorBrowser', () => ({ __esModule: true, MaximizedCodeEditorBrowser: CodeEditorMock }));

window.HTMLElement.prototype.scrollIntoView = vi.fn();
window.HTMLElement.prototype.hasPointerCapture = vi.fn();
