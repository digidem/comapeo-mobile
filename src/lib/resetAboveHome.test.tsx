import {useEffect} from 'react';
import {Text} from 'react-native';
import {
  CommonActions,
  NavigationContainer,
  createNavigationContainerRef,
  type NavigationState,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {act, render, screen} from '@testing-library/react-native';

import {resetAboveHome} from './resetAboveHome';
import type {AppStackParamsList} from '../sharedTypes/navigation';

const Stack = createNativeStackNavigator<AppStackParamsList>();

function setup() {
  const navigationRef = createNavigationContainerRef<AppStackParamsList>();
  const homeLifecycle = {mounts: 0, unmounts: 0};
  const yourTeamLifecycle = {mounts: 0, unmounts: 0};

  function Home() {
    useEffect(() => {
      homeLifecycle.mounts++;
      return () => {
        homeLifecycle.unmounts++;
      };
    }, []);
    return <Text>Home</Text>;
  }

  function YourTeam() {
    useEffect(() => {
      yourTeamLifecycle.mounts++;
      return () => {
        yourTeamLifecycle.unmounts++;
      };
    }, []);
    return <Text>YourTeam</Text>;
  }

  function Accepted() {
    return <Text>Accepted</Text>;
  }

  const ui = (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator screenOptions={{headerShown: false}}>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="YourTeam" component={YourTeam} />
        <Stack.Screen name="InviteSuccessfullyAccepted" component={Accepted} />
      </Stack.Navigator>
    </NavigationContainer>
  );

  return {ui, navigationRef, homeLifecycle, yourTeamLifecycle};
}

const acceptedRoute = {
  name: 'InviteSuccessfullyAccepted' as const,
  params: {projectName: 'Project B', projectId: 'project-b'},
};

describe('resetAboveHome', () => {
  it('keeps Home mounted and replaces the screens above it', async () => {
    const {ui, navigationRef, homeLifecycle, yourTeamLifecycle} = setup();
    await render(ui);
    await act(() => navigationRef.navigate('YourTeam'));
    const homeKey = navigationRef.getRootState().routes[0]!.key;
    expect(yourTeamLifecycle.mounts).toBe(1);

    await act(() => navigationRef.dispatch(resetAboveHome([acceptedRoute])));

    const state = navigationRef.getRootState();
    expect(state.index).toBe(1);
    expect(state.routes.map(route => route.name)).toEqual([
      'Home',
      'InviteSuccessfullyAccepted',
    ]);
    expect(state.routes[0]!.key).toBe(homeKey);
    expect(state.routes[1]!.params).toEqual(acceptedRoute.params);
    expect(homeLifecycle).toEqual({mounts: 1, unmounts: 0});
    expect(yourTeamLifecycle).toEqual({mounts: 1, unmounts: 1});
    expect(screen.getByText('Accepted')).toBeOnTheScreen();
  });

  it('puts several routes above Home in order', async () => {
    const {ui, navigationRef, homeLifecycle} = setup();
    await render(ui);

    await act(() =>
      navigationRef.dispatch(
        resetAboveHome([{name: 'YourTeam'}, acceptedRoute]),
      ),
    );

    const state = navigationRef.getRootState();
    expect(state.index).toBe(2);
    expect(state.routes.map(route => route.name)).toEqual([
      'Home',
      'YourTeam',
      'InviteSuccessfullyAccepted',
    ]);
    expect(homeLifecycle).toEqual({mounts: 1, unmounts: 0});
  });

  // Shows the test can see a remount: this is the reset resetAboveHome replaces.
  it('a reset to a new Home route remounts Home', async () => {
    const {ui, navigationRef, homeLifecycle} = setup();
    await render(ui);

    await act(() =>
      navigationRef.dispatch(
        CommonActions.reset({
          index: 1,
          routes: [{name: 'Home'}, acceptedRoute],
        }),
      ),
    );

    expect(homeLifecycle).toEqual({mounts: 2, unmounts: 1});
  });

  it('adds a new Home route when there is none', () => {
    const state = {
      key: 'root',
      index: 0,
      routeNames: ['Home', 'InviteSuccessfullyAccepted'],
      routes: [{key: 'success-1', name: 'Success'}],
      type: 'stack',
      stale: false,
    } as NavigationState;

    expect(resetAboveHome([acceptedRoute])(state)).toEqual(
      CommonActions.reset({index: 1, routes: [{name: 'Home'}, acceptedRoute]}),
    );
  });
});
