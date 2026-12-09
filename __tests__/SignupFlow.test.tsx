import { signup } from '@/src/features/auth/api';
import { useSignup } from '@/src/features/auth/hooks';
import type { RegistrationState } from '@/src/features/auth/registration';
import { saveRefreshToken } from '@/src/features/auth/secureTokens';
import { useAuthStore } from '@/src/state/useAuthStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import React from 'react';

jest.mock('expo-router', () => ({}));
jest.mock('@/src/features/auth/api', () => ({ signup: jest.fn() }));
jest.mock('@/src/features/auth/secureTokens', () => ({
  saveRefreshToken: jest.fn(),
}));

afterEach(() => useAuthStore.getState().onSignOut());

it('publishes the signup access token after the OTP context is ready', async () => {
  const email = 'ada@example.com';
  const accessToken = `header.${btoa(JSON.stringify({ userId: 'pending-user' }))}.signature`;
  const registrationState: RegistrationState = {
    accountStatus: 'PENDING_VERIFICATION',
    accountType: 'buyer',
    contacts: { email: 'PENDING', phone: 'MISSING' },
    contactHints: { email: 'a***@example.com', phone: null },
    requiredContactChannels: ['email'],
    removedContactChannels: [],
    nextAction: 'VERIFY_EMAIL',
    expiresAt: null,
  };
  jest.mocked(signup).mockResolvedValueOnce({
    userId: 'pending-user',
    accessToken,
    refreshToken: 'pending-refresh',
    message: 'A pending registration session has been created.',
    registrationState,
  });
  jest.mocked(saveRefreshToken).mockImplementationOnce(async () => {
    expect(useAuthStore.getState().access_token).toBeNull();
  });

  const queryClient = new QueryClient({
    defaultOptions: { mutations: { gcTime: Infinity } },
  });
  const { result } = await renderHook(() => useSignup(), {
    wrapper: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
  const onTokenPublished = jest.fn();
  const unsubscribe = useAuthStore.subscribe((state, previous) => {
    if (state.access_token !== previous.access_token) {
      onTokenPublished(state.verification, state.registrationState);
    }
  });
  try {
    await act(async () => {
      await result.current.mutateAsync({
        firstName: 'Ada',
        email,
        password: 'test-password',
        isSeller: false,
      });
    });
    expect(saveRefreshToken).toHaveBeenCalledWith('pending-refresh');
    expect(useAuthStore.getState().access_token).toBe(accessToken);
    expect(onTokenPublished).toHaveBeenCalledWith(
      expect.objectContaining({ email }),
      registrationState,
    );
  } finally {
    unsubscribe();
  }
});
