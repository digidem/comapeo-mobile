import {type FC} from 'react';
import {
  CompositeScreenProps,
  NavigatorScreenParams,
} from '@react-navigation/native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {MessageDescriptor} from 'react-intl';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {Attachment, DeviceRoleForNewInvite, DeviceType, PhotoEXIF} from '.';
import type {ReceivedInviteLink} from '../lib/inviteLinks';
import type {MemberApi} from '@comapeo/core';
import type {ReceivedJoinRequest} from '../hooks/useInviteLinks';
import {PermissionResponse} from 'expo-audio';
import {PhotoMetadata} from '../contexts/PersistedStores/DraftObservationStore';

export type Exports = 'Observation' | 'Tracks' | 'ObservationsWithMedia';

export interface TabBarIconProps {
  size: number;
  focused: boolean;
  color: string;
}

export type InviteProps = {
  name: string;
  deviceType: DeviceType;
  deviceId: string;
  role: DeviceRoleForNewInvite;
};

export type HomeTabsParamsList = {
  Map: undefined | {trackingOpen: boolean};
  Camera: undefined;
  ObservationsList: undefined;
};

export type TabName = keyof HomeTabsParamsList;

// --- Early Access routing pattern -----------------------------------------
// Require { isEarlyAccess: true } (literal true, not boolean) for any *early-access-only* screen.
//
// Example usage when you add the first early-only screen:
//
// type RootStackParamList = {
//   ProjectInviteDefault: { projectId: string };
//   // Early-access-only route (uncomment when needed):
//   // ProjectInviteQRCodeEarly: { projectId: string } & EarlyOnlyParam;
// };
//
// When the feature is fully adopted to the app, remove EarlyOnlyParam from the route to let TS
// surface all call sites for cleanup.
// ---------------------------------------------------------------------------

export type EarlyOnlyParam = {readonly isEarlyAccess: true};

export type RootStackParamsList = {
  Home: NavigatorScreenParams<HomeTabsParamsList>;
  GpsModal: undefined;
  Settings: undefined;
  Categories: undefined;
  AboutSettings: undefined;
  LanguageSettings: undefined;
  CoordinateFormat: undefined;
  UnitSystemSettings: undefined;
  DraftPhotoPreviewModal: {
    photoMetadata: PhotoMetadata;
    photoExif?: PhotoEXIF;
    uri: string;
    photoId: number;
  };
  AttachedPhotoPreviewModal: {
    photo: Extract<Attachment, {type: 'photo'}>;
    observationDocId: string;
  };
  ConfirmDeletePhoto: {
    onSuccess?: () => void;
    photoId: number;
  };
  TrackCategoryChooser:
    {trackAction: 'saveNew'} | {trackAction: 'editExisting'; trackId: string};
  ObservationCategoryChooser: undefined;
  AddPhoto: undefined;
  Observation: {observationId: string};
  ObservationEdit: undefined;
  ManualGpsScreen: undefined;
  CreateProject: undefined;
  NameSoloProject: undefined;
  Security: undefined;
  ObservationFields: {
    fieldIds: string[];
  };
  ObservationCreate: undefined;
  AuthScreen: undefined;
  AppPasscode: undefined;
  ObscurePasscode: undefined;
  ConfirmPasscodeSheet: {passcode: string};
  DisablePasscode: undefined;
  SetPasscode: undefined;
  EnterPassToTurnOff: undefined;
  AppSettings: undefined;
  ProjectSettings: undefined;
  Collaborate: undefined;
  JoinAProject: undefined;
  StartNewProjectIntro: undefined;
  NameDefaultProjectIntro: undefined;
  ProjectCreated: {
    name: string;
    statsShared: boolean;
  };
  YourTeam: undefined;
  SelectDevice: undefined;
  SelectMapShareDevice: undefined;
  SelectInviteeRole:
    | {
        invitee: 'device';
        name: string;
        deviceType: DeviceType;
        deviceId: string;
      }
    | {invitee: 'link'};
  InviteLinkIntro: undefined;
  InviteLinkReady: Pick<
    MemberApi.InviteLink,
    'url' | 'inviteId' | 'roleId' | 'expiresAt'
  > & {openedFrom: 'create' | 'team'};
  DeleteInviteLink: Pick<MemberApi.InviteLink, 'url' | 'inviteId'>;
  InviteLinkDeleted: {inviteId: string};
  ReviewJoinRequest: ReceivedJoinRequest;
  JoinRequestAccepted: {deviceName: string; projectName: string};
  JoinRequestDenied: undefined;
  JoinRequestConnectionLost: undefined;
  ReviewAndInvite: InviteProps;
  InviteAccepted: {name: string};
  InviteDeclined: InviteProps;
  RemoveDevice: {deviceId: string; deviceName: string};
  DeviceRemovedSuccess: {deviceName: string; projectName: string};
  UnableToCancelInvite: InviteProps;
  DeviceNameDisplay: undefined;
  DeviceNameEdit: undefined;
  SaveTrack: undefined;
  Sync: undefined;
  Track: {trackId: string};
  TrackEdit: {trackId: string; newPresetId?: string};
  CreateTestData: undefined;
  DataAndPrivacy: undefined;
  SettingsPrivacyPolicy: undefined;
  SuccessfullyAddedArchive: {archiveName: string; url: string};
  BackgroundMaps: undefined;
  MapReceivedBottomSheet: {
    shareId: string;
  };
  ReplaceBackgroundMap: {
    shareId: string;
  };
  ReceivingBackgroundMap: {
    shareId: string;
  };
  SendingBackgroundMap: {
    shareId: string;
  };
  MapShareCanceledBottomSheet: undefined;
  ExchangeSettingsBottomSheet: undefined;
  AudioAskPermissionBottomSheet: {
    audioPermission: PermissionResponse;
  };
  AudioRecording: undefined;
  AudioDraftPlaybackScreen: {
    uri: string;
    createdAt: number;
    showRecordingSavedText: boolean;
    audioId: number;
  };
  AudioAttachmentPlaybackScreen: {
    driveDiscoveryId: string;
    name: string;
    type: 'audio';
    createdAt?: string;
  };
  InviteReceived: {inviteId: string};
  RequestToJoin: ReceivedInviteLink;
  JoinProject: ReceivedInviteLink;
  UpdateCoMapeo: undefined;
  InviteSuccessfullyAccepted: {projectName: string; projectId: string};
  InviteCanceled: {projectName: string};
  RemovedFromProjectBottomSheet: undefined;
  ObservationMetadata: {observationId: string};
  ErrorBottomSheet: {error: Error};
  BackgroundMapErrorBottomSheet: {title: string; description: string};
  AllProjects: undefined;
  EditProjectDetails: undefined;
  TrackRecordingActive: undefined;
  RemoteArchive: undefined;
  AddRemoteArchive: undefined;
  RemoveRemoteArchive: {
    baseUrl: string;
    name?: string;
    serverDeviceId: string;
  };
  ExportObservations: undefined;
  DidNotMoveBottomSheet: undefined;
  ShareProjectStats: {projectName: string};
  AppUsagePromptInterstitial: undefined;
  AppUsageSharingSuccess: undefined;
  ExportSuccess: {exportType: Exports};
  ProjectStatistics: undefined;
  ProjectStatsTurnedOff: undefined;
  EarlyAccess: undefined;
  EarlyAccessOff: undefined;
  MetricsResetWarning: {
    metric: 'diagnostics' | 'appUsage';
    sharing: 'on' | 'off';
  };
  EditQADeviceName: undefined;
  LeaveProjectWarning: {
    memberType: 'coordinator' | 'participant';
    warningType: 'lastCoordinator' | 'lastDevice';
    deviceType: DeviceType;
  };
  LeaveProject: {
    memberType: 'coordinator' | 'participant';
  };
  LeftProjectConfirmation: {projectName: string};
  CollaboratorInfo: {
    deviceId: string;
    isOwnDevice: boolean;
    memberType: 'coordinator' | 'participant';
  };
  ConfirmTrackDiscardBottomSheet: {trackId: string};
  MapAddedBottomSheet: undefined;
  DeleteCustomMapBottomSheet: undefined;
  WhatsIncludedBottomSheet: undefined;
  ConfirmDiscardObservationBottomSheet: undefined;
  ConfirmDiscardObservationEditBottomSheet: undefined;
  ConfirmDiscardTrackBottomSheet: undefined;
  TurnOffPasscodeBottomSheet: undefined;
  ConfirmDeleteObservationBottomSheet: {observationId: string};
  ConfirmDeleteTrackBottomSheet: {trackId: string};
};

export type OnboardingParamsList = {
  IntroToCoMapeo: undefined;
  DataPrivacy: undefined;
  DeviceNaming: undefined;
  OnboardingPrivacyPolicy: undefined;
  AlwaysStayNotified: undefined;
  Success: undefined;
  ErrorBottomSheet: {error: Error};
};

export type AppStackParamsList = RootStackParamsList & OnboardingParamsList;

export type NativeRootNavigationProps<
  ScreenName extends keyof AppStackParamsList,
> = NativeStackScreenProps<AppStackParamsList, ScreenName>;

export type NativeNavigationComponent<
  ScreenName extends keyof AppStackParamsList,
> = FC<NativeRootNavigationProps<ScreenName>> & {
  navTitle: MessageDescriptor;
};

export type NativeHomeTabsNavigationProps<
  ScreenName extends keyof HomeTabsParamsList,
> = CompositeScreenProps<
  BottomTabScreenProps<HomeTabsParamsList, ScreenName>,
  NativeStackScreenProps<AppStackParamsList>
>;
