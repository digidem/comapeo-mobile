import {useEffect, useRef} from 'react';
import {
  AlreadyJoinedError,
  UnknownInviteIDRedeemAttemptError,
} from '@comapeo/core/errors.js';
import {
  useJoinRequestFailed,
  useJoinRequestsReceived,
} from '../hooks/useInviteLinks';
import {isEditingScreen, isInviteScreen} from '../lib/screenNameChecks';
import {getEventErrorCode} from '../utils/errors';
import type {
  FailedJoinRequest,
  ReceivedJoinRequest,
} from '../hooks/useInviteLinks';

// core denies these and drops the connection, so the coordinator has
// nothing to do and should not see an error.
const AUTO_DENIED_CODES: string[] = [
  UnknownInviteIDRedeemAttemptError.code,
  AlreadyJoinedError.code,
];

export const PendingJoinRequestsListener = ({
  currentRouteName,
  navigateToJoinRequestScreen,
  navigateToJoinRequestError,
}: {
  currentRouteName: string | undefined;
  navigateToJoinRequestScreen: (request: ReceivedJoinRequest) => void;
  navigateToJoinRequestError: (error: Error) => void;
}) => {
  const joinRequests = useJoinRequestsReceived();
  const failure = useJoinRequestFailed();
  const openedCount = useRef(0);
  const shownFailure = useRef<FailedJoinRequest | null>(null);

  useEffect(() => {
    const joinRequest = joinRequests[openedCount.current];
    if (!joinRequest) return;
    if (!currentRouteName) return;
    if (isInviteScreen(currentRouteName)) return;
    if (isEditingScreen(currentRouteName)) return;

    openedCount.current += 1;
    navigateToJoinRequestScreen(joinRequest);
  }, [joinRequests, currentRouteName, navigateToJoinRequestScreen]);

  useEffect(() => {
    if (!failure || failure === shownFailure.current) return;
    if (!currentRouteName) return;
    if (isEditingScreen(currentRouteName)) return;

    shownFailure.current = failure;

    if (AUTO_DENIED_CODES.includes(getEventErrorCode(failure.error) ?? '')) {
      return;
    }

    navigateToJoinRequestError(failure.error);
  }, [failure, currentRouteName, navigateToJoinRequestError]);

  return null;
};
