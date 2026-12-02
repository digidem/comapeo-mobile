import {createContext, ReactNode, useContext} from 'react';
import {useStore} from 'zustand';

import {LocationObject} from 'expo-location';
import {createStore} from 'zustand';

export type LocationState = {
  location: LocationObject | undefined;
  throttledMapLocation: LocationObject | undefined;
};

function createInitialState(): LocationState {
  return {
    throttledMapLocation: undefined,
    location: undefined,
  };
}

function createLocationStore() {
  const store = createStore(() => createInitialState());

  const actions = {
    setLocation: (location: LocationObject | undefined) => {
      store.setState({location});
    },
    setThrottledMapLocation: (
      throttledMapLocation: LocationObject | undefined,
    ) => {
      store.setState({throttledMapLocation});
    },
  };

  const nonReactiveState = {
    getNonReactiveLocation: () => store.getState().location,
    getNonReactiveThrottledMapLocation: () =>
      store.getState().throttledMapLocation,
  };

  return {
    store,
    actions,
    nonReactiveState,
  };
}

type LocationStore = ReturnType<typeof createLocationStore>;

const LocationStoreContext = createContext<LocationStore | null>(null);

export const LocationProvider = ({children}: {children: ReactNode}) => {
  return (
    <LocationStoreContext value={createLocationStore()}>
      {children}
    </LocationStoreContext>
  );
};

export function useLocationContext() {
  const context = useContext(LocationStoreContext);
  if (context === null) {
    throw new Error('Location Context not intialized');
  }
  return context;
}

export function useLocationActions() {
  const {actions} = useLocationContext();
  return actions;
}

export function useNonReactiveLocationState() {
  const {nonReactiveState} = useLocationContext();
  return nonReactiveState;
}

export function useLocationState(): LocationState;
export function useLocationState<T>(selector: (state: LocationState) => T): T;
export function useLocationState<T>(selector?: (state: LocationState) => T) {
  const {store} = useLocationContext();
  return useStore(store, selector!);
}
