import {type ReactNode} from 'react';
import {StyleSheet, View} from 'react-native';
import {
  defineMessages,
  FormattedMessage,
  useIntl,
  type MessageDescriptor,
} from 'react-intl';
import {useKeepAwake} from 'expo-keep-awake';
import {usePreventBackNavigation} from '../../hooks/usePreventBackNavigation';
import {useBottomPaddingWithSafeArea} from '../../hooks/useBottomPaddingWithSafeArea';

import {
  useCancelJoinRequest,
  useManyProjects,
  useSingleJoinRequest,
} from '@comapeo/core-react';
import {
  AlreadyJoinedError,
  ProjectExistsError,
  UnknownInviteIDError,
} from '@comapeo/core/errors.js';
import {
  getJoinFailureCopy,
  toJoinFailureCode,
  type JoinFailureCode,
} from './joinFailure';
import {ScreenContentWithButtonDockNoHeader} from '../../sharedComponents/ScreenContentWithButtonDock/ScreenContentWithButtonDockNoHeader';
import {IconTitleDescription} from '../../sharedComponents/IconTitleDescription';
import {ProjectCard} from '../../sharedComponents/ProjectCard';
import {InviteRoleRow} from '../../sharedComponents/InviteRoleRow';
import {Bar as ProgressBar} from 'react-native-progress';
import {PrimaryButton, SecondaryButton} from '../../sharedComponents/Buttons';
import {BodyText} from '../../sharedComponents/Text/BodyText';
import {HeaderText} from '../../sharedComponents/Text/HeaderText';
import {useActiveProjectIdActions} from '../../contexts/ActiveProjectIdStoreContext';
import {COORDINATOR_ROLE_ID} from '../../sharedTypes';
import {
  COMAPEO_BLUE,
  DARK_GREY,
  DARK_GREEN,
  MANGO,
  VERY_LIGHT_GREY,
  WARNING_RED,
  WHITE,
} from '../../lib/styles';
import MaterialIcon from '@react-native-vector-icons/material-icons';
import {StatusCircleIcon} from '../../sharedComponents/StatusCircleIcon';
import SuccessCheck from '../../images/Success.svg';
import {
  isInviteLinkExpired,
  type ReceivedInviteLink,
} from '../../lib/inviteLinks';
import type {NativeRootNavigationProps} from '../../sharedTypes/navigation';

const SUCCESS_ICON_SIZE = 100;

const ALREADY_JOINED_CODES: string[] = [
  AlreadyJoinedError.code,
  ProjectExistsError.code,
];

const m = defineMessages({
  connecting: {
    id: 'screens.Invites.JoinProject.connecting',
    defaultMessage: 'Connecting to Project Coordinator...',
  },
  beingReviewed: {
    id: 'screens.Invites.JoinProject.beingReviewed',
    defaultMessage: 'Request being reviewed...',
  },
  nowJoining: {
    id: 'screens.Invites.JoinProject.nowJoining',
    defaultMessage: 'Request accepted, now joining...',
  },
  keepOpen: {
    id: 'screens.Invites.JoinProject.keepOpen',
    defaultMessage:
      'Both Coordinator and Invited Device must keep CoMapeo open until the request is approved.',
  },
  cancel: {
    id: 'screens.Invites.JoinProject.cancel',
    defaultMessage: 'Cancel',
  },
  joined: {
    id: 'screens.Invites.JoinProject.joined',
    defaultMessage: 'Joined!',
  },
  joinedProject: {
    id: 'screens.Invites.JoinProject.joinedProject',
    defaultMessage: 'This device joined project <bold>{projectName}</bold>',
  },
  alreadyJoined: {
    id: '$1screens.Invites.JoinProject.alreadyJoined',
    defaultMessage: 'Already Joined!',
  },
  alreadyJoinedProject: {
    id: 'screens.Invites.JoinProject.alreadyJoinedProject',
    defaultMessage:
      'This device already joined project <bold>{projectName}</bold>',
  },
  viewProject: {
    id: 'screens.Invites.JoinProject.viewProject',
    defaultMessage: 'View Project',
  },
  close: {
    id: 'screens.Invites.JoinProject.close',
    defaultMessage: 'Close',
  },
});

export function JoinProject({
  route,
  navigation,
}: NativeRootNavigationProps<'JoinProject'>) {
  const invite = route.params;

  usePreventBackNavigation();
  useKeepAwake();

  // Because the coordinator only listens if they have an active link, compute the expiration to create the correct error
  if (isInviteLinkExpired(invite)) {
    return (
      <JoinFailure
        code={UnknownInviteIDError.code}
        onClose={() => navigation.goBack()}
      />
    );
  }

  return (
    <JoinRequestStatus invite={invite} onClose={() => navigation.goBack()} />
  );
}

function JoinRequestStatus({
  invite,
  onClose,
}: {
  invite: ReceivedInviteLink;
  onClose: () => void;
}) {
  const {formatMessage: t} = useIntl();
  const {data: joinRequest} = useSingleJoinRequest({
    inviteId: invite.inviteIdString,
  });
  const {data: projects} = useManyProjects();
  const cancelJoinRequest = useCancelJoinRequest();

  // Leaving the screen does not stop the join, so cancel it explicitly.
  const handleCancel = () =>
    cancelJoinRequest.mutate(
      {inviteId: invite.inviteIdString},
      {onSettled: onClose},
    );

  if (joinRequest.status === 'failed') {
    // A device that is already in a project sees the same confirmation a new joiner
    // sees. The response carries no project id, so have to match on the link's name.
    const joinedProjectId = ALREADY_JOINED_CODES.includes(joinRequest.error)
      ? projects.find(({name}) => name === invite.projectName)?.projectId
      : undefined;

    return joinedProjectId ? (
      <JoinSuccess
        title={m.alreadyJoined}
        description={m.alreadyJoinedProject}
        projectName={invite.projectName}
        projectId={joinedProjectId}
        onClose={onClose}
      />
    ) : (
      <JoinFailure
        code={toJoinFailureCode(joinRequest.error)}
        onClose={onClose}
      />
    );
  }

  if (joinRequest.status === 'completed') {
    return (
      <JoinSuccess
        title={m.joined}
        description={m.joinedProject}
        projectName={invite.projectName}
        projectId={joinRequest.projectId}
        onClose={onClose}
      />
    );
  }
  const {status} = joinRequest;
  const isJoining = status === 'accepted';
  const progressTitle = isJoining
    ? t(m.nowJoining)
    : status === 'connecting'
      ? t(m.connecting)
      : t(m.beingReviewed);

  const badgeColor = isJoining
    ? DARK_GREEN
    : status === 'connecting'
      ? MANGO
      : COMAPEO_BLUE;

  return (
    <JoinProgress
      title={progressTitle}
      badgeColor={badgeColor}
      projectName={invite.projectName}
      isCoordinator={invite.roleId === COORDINATOR_ROLE_ID}
      isJoining={isJoining}
      onCancel={handleCancel}
    />
  );
}

function JoinSuccess({
  title,
  description,
  projectName,
  projectId,
  onClose,
}: {
  title: MessageDescriptor;
  description: MessageDescriptor;
  projectName: string;
  projectId: string;
  onClose: () => void;
}) {
  const {formatMessage: t} = useIntl();
  const {setActiveProjectId} = useActiveProjectIdActions();

  return (
    <ScreenContentWithButtonDockNoHeader
      contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}
      topButton={
        <PrimaryButton
          fullSize
          text={t(m.viewProject)}
          onPress={() => setActiveProjectId(projectId)}
        />
      }
      bottomButton={
        <SecondaryButton fullSize text={t(m.close)} onPress={onClose} />
      }>
      <IconTitleDescription
        icon={
          <SuccessCheck width={SUCCESS_ICON_SIZE} height={SUCCESS_ICON_SIZE} />
        }
        title={t(title)}
        titleVariant="header1"
        description={
          <FormattedMessage
            {...description}
            values={{
              projectName,
              bold: (chunks: ReactNode) => (
                <HeaderText variant="header5">{chunks}</HeaderText>
              ),
            }}
          />
        }
      />
    </ScreenContentWithButtonDockNoHeader>
  );
}

function JoinFailure({
  code,
  onClose,
}: {
  code: JoinFailureCode;
  onClose: () => void;
}) {
  const {formatMessage: t} = useIntl();
  const copy = getJoinFailureCopy(code);

  return (
    <ScreenContentWithButtonDockNoHeader
      contentContainerStyle={{flexGrow: 1, justifyContent: 'center'}}
      bottomButton={
        <SecondaryButton fullSize text={t(m.close)} onPress={onClose} />
      }>
      <IconTitleDescription
        icon={
          <StatusCircleIcon
            icon={copy.icon}
            badge={{color: WARNING_RED, name: 'priority-high'}}
            size={SUCCESS_ICON_SIZE}
          />
        }
        title={t(copy.title)}
        description={copy.description && t(copy.description)}
      />
    </ScreenContentWithButtonDockNoHeader>
  );
}

function JoinProgress({
  title,
  badgeColor,
  projectName,
  isCoordinator,
  isJoining,
  onCancel,
}: {
  title: string;
  badgeColor: string;
  projectName: string;
  isCoordinator: boolean;
  isJoining: boolean;
  onCancel: () => void;
}) {
  const {formatMessage: t} = useIntl();
  const paddingBottom = useBottomPaddingWithSafeArea();

  return (
    <View style={[styles.container, {paddingBottom}]}>
      <View style={styles.contentContainer}>
        <StatusCircleIcon
          icon={{name: 'manage-accounts', color: DARK_GREY}}
          badge={{color: badgeColor, name: isJoining ? 'check' : undefined}}
        />
        <HeaderText variant="header2" style={styles.progressTitle}>
          {title}
        </HeaderText>

        <ProjectCard
          projectName={projectName}
          borderColor={isJoining ? DARK_GREEN : undefined}>
          <InviteRoleRow isCoordinator={isCoordinator} />
        </ProjectCard>

        {/* Indeterminate because join-request-update carries no progress. */}
        {isJoining ? (
          <View style={styles.progressContainer}>
            <MaterialIcon
              name="sync"
              size={24}
              color={COMAPEO_BLUE}
              style={styles.syncIcon}
            />
            <ProgressBar
              indeterminate
              indeterminateAnimationDuration={2000}
              width={250}
              height={8}
              borderRadius={0}
              color={COMAPEO_BLUE}
              unfilledColor={VERY_LIGHT_GREY}
              borderWidth={0}
              borderColor={WHITE}
            />
          </View>
        ) : (
          <BodyText variant="smallMeta" style={styles.keepOpen}>
            {t(m.keepOpen)}
          </BodyText>
        )}
      </View>

      {isJoining ? null : (
        <SecondaryButton fullSize text={t(m.cancel)} onPress={onCancel} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: '100%',
    alignItems: 'center',
    padding: 20,
  },
  contentContainer: {
    flex: 1,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  progressTitle: {
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  progressContainer: {
    gap: 15,
  },
  syncIcon: {
    alignSelf: 'flex-start',
  },
  keepOpen: {
    textAlign: 'center',
    paddingHorizontal: 8,
  },
});
