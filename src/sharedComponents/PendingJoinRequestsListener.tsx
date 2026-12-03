import {useEffect, useRef} from 'react';
import {UnknownInviteIDRedeemAttemptError} from '@comapeo/core/errors.js';
import {
  useJoinRequestFailed,
  useJoinRequestReceived,
} from '../hooks/useInviteLinks';
import {isEditingScreen, isInviteScreen} from '../lib/screenNameChecks';
import {getEventErrorCode} from '../utils/errors';
import type {
  FailedJoinRequest,
  ReceivedJoinRequest,
} from '../hooks/useInviteLinks';

export const PendingJoinRequestsListener = ({
  currentRouteName,
  navigateToJoinRequestScreen,
  navigateToJoinRequestError,
}: {
  currentRouteName: string | undefined;
  navigateToJoinRequestScreen: (request: ReceivedJoinRequest) => void;
  navigateToJoinRequestError: (error: Error) => void;
}) => {
  const joinRequest = useJoinRequestReceived();
  const failure = useJoinRequestFailed();
  const openedRequest = useRef<ReceivedJoinRequest | null>(null);
  const shownFailure = useRef<FailedJoinRequest | null>(null);

  useEffect(() => {
    if (!joinRequest || joinRequest === openedRequest.current) return;
    if (!currentRouteName) return;
    if (isInviteScreen(currentRouteName)) return;
    if (isEditingScreen(currentRouteName)) return;

    openedRequest.current = joinRequest;
    navigateToJoinRequestScreen(joinRequest);
  }, [joinRequest, currentRouteName, navigateToJoinRequestScreen]);

  useEffect(() => {
    if (!failure || failure === shownFailure.current) return;
    if (!currentRouteName) return;
    if (isEditingScreen(currentRouteName)) return;

    shownFailure.current = failure;

    // core already denied this device and dropped the connection, so the
    // coordinator has nothing to do here and should not see an error.
    if (
      getEventErrorCode(failure.error) ===
      UnknownInviteIDRedeemAttemptError.code
    ) {
      return;
    }

    navigateToJoinRequestError(failure.error);
  }, [failure, currentRouteName, navigateToJoinRequestError]);

  return null;
};
