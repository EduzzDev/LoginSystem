import { afterEach, expect, test } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import SubmitButton from '../../../src/components/SubmitButton';


afterEach(cleanup)

test('show text login', () => {
    render(<SubmitButton>Sign In</SubmitButton>)

    const button = screen.getByRole('button', { name: 'Sign In' })

    expect(button).toBeTruthy()
    expect(button.type).toBe('submit')
});

test('show text registration', () => {
    render(<SubmitButton>Create account</SubmitButton>)

    expect(
        screen.getByRole('button', { name: 'Create account' }),
    ).toBeTruthy()
});