import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { I18nextProvider } from 'react-i18next';
import PlayerScreen from '../src/screens/PlayerScreen';
import i18n from '../src/i18n';

jest.mock('react-native-video', () => 'Video');

jest.mock('../src/context/LibraryContext', () => {
  const video = {
    id: '/storage/DCIM/Camera/a.mp4',
    name: 'a.mp4',
    path: '/storage/DCIM/Camera/a.mp4',
    size: 1024,
    duration: 120,
    mtime: new Date(0),
    extension: '.mp4',
  };
  const folder = {
    id: '/storage/DCIM/Camera',
    name: 'Camera',
    path: '/storage/DCIM/Camera',
    videos: [video],
    totalSize: 1024,
    updatedAt: new Date(0),
  };
  return {
    useLibrary: () => ({
      getFolder: () => folder,
    }),
  };
});

test('renders the player screen', async () => {
  const navigation = { goBack: jest.fn(), setParams: jest.fn() };
  const route = {
    key: 'Player-1',
    name: 'Player',
    params: {
      folderId: '/storage/DCIM/Camera',
      videoId: '/storage/DCIM/Camera/a.mp4',
    },
  };

  let tree: ReactTestRenderer.ReactTestRenderer;

  await ReactTestRenderer.act(async () => {
    tree = ReactTestRenderer.create(
      <I18nextProvider i18n={i18n}>
        <SafeAreaProvider>
          <PlayerScreen
            route={route as never}
            navigation={navigation as never}
          />
        </SafeAreaProvider>
      </I18nextProvider>,
    );
    await new Promise<void>(resolve => setTimeout(() => resolve(), 0));
    tree.unmount();
  });

  expect(tree!).toBeDefined();
});
