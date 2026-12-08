import * as React from 'react';
import { render } from '@testing-library/react';
import { Field } from '../Field/Field.js';
import { ProgressBar } from './ProgressBar.js';

describe('ProgressBar intent', () => {
  it.each([
    [undefined, {}, 'brand'],
    ['none', {}, 'brand'],
    ['success', {}, 'success'],
    ['error', { intent: 'warning' }, 'warning'],
    ['error', { intent: 'brand' }, 'brand'],
    ['error', { color: 'warning' }, 'warning'],
    ['error', { color: 'brand' }, 'brand'],
    ['error', { intent: 'brand', color: 'warning' }, 'brand'],
  ] as const)('resolves Field state %s and props %p to %s', (validationState, props, intent) => {
    const bar = <ProgressBar {...props} aria-label="Upload progress" value={0.5} />;
    const { getByRole } = render(validationState ? <Field validationState={validationState}>{bar}</Field> : bar);
    const progressBar = getByRole('progressbar', { name: 'Upload progress' });

    expect(progressBar).toHaveAttribute('data-intent', intent);
    expect(progressBar).not.toHaveAttribute('intent');
    expect(progressBar).not.toHaveAttribute('color');
    expect(progressBar).not.toHaveAttribute('data-color');
  });
});
