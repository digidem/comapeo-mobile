import {useEffect, useRef, useState} from 'react';
import * as Linking from 'expo-linking';
import {
  isUnsupportedVersionLink,
  parseInviteLink,
  type ReceivedInviteLink,
} from '../../lib/inviteLinks';
import {isInviteScreen, isEditingScreen} from '../../lib/screenNameChecks';

// An object, not a string: tapping the same link twice has to count as two
// taps, and a string would be the same value both times.
type OpenedLink = {url: string};

function launchLink(): OpenedLink | null {
  const url = Linking.getLinkingURL();
  return url ? {url} : null;
}

export const DeepLinkListener = ({
  currentRouteName,
  navigateToReceivedLink,
  navigateToUpdatePrompt,
}: {
  currentRouteName: string | undefined;
  navigateToReceivedLink: (invite: ReceivedInviteLink) => void;
  navigateToUpdatePrompt: () => void;
}) => {
  const [link, setLink] = useState(launchLink);
  const openedLink = useRef<OpenedLink | null>(null);

  useEffect(() => {
    function onUrl({url}: {url: string}) {
      setLink({url});
    }

    // React Native dropped removeEventListener, so we remove this listener
    // through the returned subscription instead.
    // eslint-disable-next-line @eslint-react/web-api-no-leaked-event-listener
    const subscription = Linking.addEventListener('url', onUrl);
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!link || link === openedLink.current) return;
    if (!currentRouteName) return;
    // In the middle of invite already, so ignore this link rather than open it again.
    if (isInviteScreen(currentRouteName)) {
      openedLink.current = link;
      return;
    }
    if (isEditingScreen(currentRouteName)) return;

    openedLink.current = link;
    // Without this, a reload reads the same launch url again.
    Linking.clearInitialURL();

    const invite = parseInviteLink(link.url);
    if (!invite) {
      if (isUnsupportedVersionLink(link.url)) navigateToUpdatePrompt();
      return;
    }

    navigateToReceivedLink({...invite, url: link.url});
  }, [link, currentRouteName, navigateToReceivedLink, navigateToUpdatePrompt]);

  return null;
};
