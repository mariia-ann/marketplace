import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { router } from 'expo-router';
import CreateShop from '@/app/(seller)/create-shop';

jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
  },
}));

jest.mock('@/src/components/ui/welcome_page/WelcomeBackground', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');
  return function MockWelcomeBackground() {
    return createElement(View, { testID: 'welcome-background' });
  };
});

jest.mock('@/src/components/common/buttons/PrimaryButton', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return function MockPrimaryButton({
    title,
    onPress,
  }: {
    title: string;
    onPress?: () => void;
  }) {
    return createElement(Text, { onPress }, title);
  };
});

jest.mock('@/src/components/common/buttons/SecondaryButton', () => {
  const { createElement } = jest.requireActual<typeof import('react')>('react');
  const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
  return function MockSecondaryButton({
    title,
    onPress,
  }: {
    title: string;
    onPress?: () => void;
  }) {
    return createElement(Text, { onPress }, title);
  };
});

describe('CreateShop', () => {
  const pushMock = router.push as jest.Mock;

  beforeEach(() => {
    pushMock.mockClear();
  });

  it('renders title and buttons', async () => {
    const { getByText } = await render(<CreateShop />);

    expect(getByText('створіть свій магазин')).toBeTruthy();
    expect(getByText('Почати')).toBeTruthy();
    expect(getByText('Відмовитись')).toBeTruthy();
  });

  it('navigates to step1 on start', async () => {
    const { getByText } = await render(<CreateShop />);

    await fireEvent.press(getByText('Почати'));

    expect(pushMock).toHaveBeenCalledWith('/(seller)/create-shop/step1');
  });

  it('navigates to seller profile on cancel', async () => {
    const { getByText } = await render(<CreateShop />);

    await fireEvent.press(getByText('Відмовитись'));

    expect(pushMock).toHaveBeenCalledWith('/(seller)');
  });
});
