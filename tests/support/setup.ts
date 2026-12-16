import 'react-native-gesture-handler/jestSetup';

import { setUpTests } from 'react-native-reanimated';

// Connects gestures to the phone's animation thread, which tests don't have.
jest.mock(
  'react-native-gesture-handler/lib/module/handlers/gestures/installUIRuntimeBindings',
  () => ({
    installUIRuntimeBindings: () => {},
  }),
);
jest.mock('react-native-keyboard-controller', () =>
  jest.requireActual('react-native-keyboard-controller/jest'),
);
jest.mock(
  'react-native-safe-area-context',
  () => jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

setUpTests();
