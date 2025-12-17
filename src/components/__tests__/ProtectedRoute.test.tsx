import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProtectedRoute } from '../ProtectedRoute';
import '@testing-library/jest-dom/vitest';

vi.mock('@clerk/clerk-react', () => ({
  useAuth: () => ({
    isLoaded: true,
    isSignedIn: true,
  }),
}));

const Child = () => <div>Protected content</div>;

describe('ProtectedRoute', () => {
  it('renders children when user is signed in', () => {
    render(
      <MemoryRouter>
        <ProtectedRoute>
          <Child />
        </ProtectedRoute>
      </MemoryRouter>
    );

    expect(screen.getByText('Protected content')).toBeInTheDocument();
  });
});
