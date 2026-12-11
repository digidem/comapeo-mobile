import {
  CommonActions,
  type NavigationState,
  type PartialState,
} from '@react-navigation/native';
import type {AppStackParamsList} from '../sharedTypes/navigation';

type RouteAboveHome = {
  [Name in keyof AppStackParamsList]: {
    name: Name;
    params?: AppStackParamsList[Name];
  };
}[keyof AppStackParamsList];

/**
 * Reset the root stack to Home with `routesAbove` on top, keeping the existing
 * Home route. A route that keeps its key stays mounted; a new `{name: 'Home'}`
 * would rebuild Home and its map, which can crash MapLibre on Android.
 */
export function resetAboveHome(routesAbove: RouteAboveHome[]) {
  return (state: Readonly<NavigationState>) => {
    const home = state.routes.find(route => route.name === 'Home') as
      PartialState<NavigationState>['routes'][number] | undefined;
    return CommonActions.reset({
      index: routesAbove.length,
      routes: [home ?? {name: 'Home'}, ...routesAbove],
    });
  };
}
