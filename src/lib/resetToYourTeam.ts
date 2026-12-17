import {NavigationProp} from '@react-navigation/native';
import type {AppStackParamsList} from '../sharedTypes/navigation';
import {resetAboveHome} from './resetAboveHome';

type Navigation = NavigationProp<AppStackParamsList>;
type Dispatch = Navigation['dispatch'];

export function resetToYourTeam(dispatch: Dispatch) {
  dispatch(resetAboveHome([{name: 'ProjectSettings'}, {name: 'YourTeam'}]));
}
