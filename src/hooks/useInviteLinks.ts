import {useEffect, useState} from 'react';
import {useClientApi} from '@comapeo/core-react';

export type ReceivedJoinRequest = {
  projectId: string;
  deviceId: string;
  inviteId: string;
  deviceName: string;
};

// Several people can redeem a link at once, so we queue up the requests in the order
// they arrive instead of overwriting each other.
export function useJoinRequestsReceived(): ReceivedJoinRequest[] {
  const clientApi = useClientApi();
  const [requests, setRequests] = useState<ReceivedJoinRequest[]>([]);

  useEffect(() => {
    function onJoinRequest(
      projectId: string,
      deviceId: string,
      inviteId: string,
      deviceName: string,
    ) {
      setRequests(current => [
        ...current,
        {projectId, deviceId, inviteId, deviceName},
      ]);
    }

    clientApi.on('invite-link-join-request', onJoinRequest);
    return () => {
      clientApi.off('invite-link-join-request', onJoinRequest);
    };
  }, [clientApi]);

  return requests;
}

export type FailedJoinRequest = {
  error: Error;
  deviceId: string;
  inviteId: string;
};

export function useJoinRequestFailed(): FailedJoinRequest | null {
  const clientApi = useClientApi();
  const [failure, setFailure] = useState<FailedJoinRequest | null>(null);

  useEffect(() => {
    function onFailed(error: Error, deviceId: string, inviteId: string) {
      setFailure({error, deviceId, inviteId});
    }

    clientApi.on('invite-link-join-request-error', onFailed);
    return () => {
      clientApi.off('invite-link-join-request-error', onFailed);
    };
  }, [clientApi]);

  return failure;
}
