import {useEffect, useState} from 'react';
import {useClientApi} from '@comapeo/core-react';

export type ReceivedJoinRequest = {
  projectId: string;
  deviceId: string;
  inviteId: string;
  deviceName: string;
};

export function useJoinRequestReceived(): ReceivedJoinRequest | null {
  const clientApi = useClientApi();
  const [request, setRequest] = useState<ReceivedJoinRequest | null>(null);

  useEffect(() => {
    function onJoinRequest(
      projectId: string,
      deviceId: string,
      inviteId: string,
      deviceName: string,
    ) {
      setRequest({projectId, deviceId, inviteId, deviceName});
    }

    clientApi.on('invite-link-join-request', onJoinRequest);
    return () => {
      clientApi.off('invite-link-join-request', onJoinRequest);
    };
  }, [clientApi]);

  return request;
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
