import {useManyProjects, useOwnDeviceInfo} from '@comapeo/core-react';
import {useCallback, useMemo} from 'react';
import {ListRenderItem, View} from 'react-native';
import {defineMessages, useIntl} from 'react-intl';
import {useNavigationFromRoot} from '../hooks/useNavigationWithTypes';
import {useActiveProjectIdActions} from '../contexts/ActiveProjectIdStoreContext';
import {PrimaryButton, SecondaryButton} from '../sharedComponents/Buttons';
import Ionicons from '@react-native-vector-icons/ionicons';
import {FlatList} from 'react-native';
import {useTracking} from '../hooks/useTracking';
import {useActiveProject} from '../contexts/ActiveProjectContext';
import {ColorCard} from '../sharedComponents/ColorCard';
import {HeaderText} from '../sharedComponents/Text/HeaderText';
import {COMAPEO_BLUE, LIGHT_BLUE} from '../lib/styles';
import {BottomSheetWrapper} from '../sharedComponents/BottomSheetWrapper';
import CheckMark from '../images/CheckMark.svg';
import {DEFAULT_PROJECT_COLOR} from '../constants';

const m = defineMessages({
  newCollab: {
    id: '$1allProjects.newCollab',
    defaultMessage: 'New Collaboration',
  },
  close: {
    id: '$1allProjects.close',
    defaultMessage: 'Close',
  },
});

type ProjectListItem = ReturnType<typeof useManyProjects>['data'][number];

export const AllProjects = () => {
  const {data} = useManyProjects();
  const {data: deviceInfo} = useOwnDeviceInfo();
  const {projectId: currentProjectId} = useActiveProject();
  const {setActiveProjectId} = useActiveProjectIdActions();
  // Every route this sheet leads to is reached with `replace`: iOS keeps a
  // modal presented above anything pushed after it, so the sheet has to leave
  // the stack in the same action or it covers wherever the user just went.
  const {goBack, replace} = useNavigationFromRoot();
  const {formatMessage} = useIntl();
  const {isTracking} = useTracking();

  const dataWithCurrentProjOnTop = useMemo(
    () =>
      [...data].sort((a, b) => {
        if (a.projectId === currentProjectId) return -1;
        if (b.projectId === currentProjectId) return 1;
        return 0; // Keep original order for other elements
      }),
    [currentProjectId, data],
  );

  const handlePressId = useCallback(
    (targetProjectId: string) => {
      if (currentProjectId === targetProjectId) {
        goBack();
        return;
      }
      if (isTracking && currentProjectId !== targetProjectId) {
        replace('TrackRecordingActive');
        return;
      }
      setActiveProjectId(targetProjectId);
      goBack();
    },
    [currentProjectId, isTracking, goBack, replace, setActiveProjectId],
  );

  const renderItem = useCallback<ListRenderItem<ProjectListItem>>(
    ({item}) => {
      const isSelected = item.projectId === currentProjectId;
      const color = item.name
        ? item.projectColor || DEFAULT_PROJECT_COLOR
        : LIGHT_BLUE;
      const label = item.name || deviceInfo.name || '';
      const testID = `project_card_${label.toLowerCase().replace(/\s+/g, '_')}`;

      return (
        <ProjectListItem
          isSelected={isSelected}
          onPress={() => handlePressId(item.projectId)}
          color={color}
          label={label}
          testID={testID}
        />
      );
    },
    [handlePressId, currentProjectId, deviceInfo],
  );

  return (
    <BottomSheetWrapper closeOnBackButtonPress>
      <FlatList<ProjectListItem>
        contentContainerStyle={{gap: 20, paddingBottom: 2}}
        data={dataWithCurrentProjOnTop}
        keyExtractor={p => p.projectId}
        initialNumToRender={6}
        windowSize={5}
        removeClippedSubviews
        renderItem={renderItem}
      />

      <PrimaryButton
        fullSize={true}
        onPress={() => {
          if (isTracking) {
            replace('TrackRecordingActive');
            return;
          }
          replace('Collaborate');
        }}
        style={{alignSelf: 'center', marginBottom: 10, marginTop: 20}}
        text={formatMessage(m.newCollab)}
      />
      <SecondaryButton
        fullSize={true}
        style={{alignSelf: 'center'}}
        text={formatMessage(m.close)}
        onPress={() => {
          goBack();
        }}
        renderIcon={({color, size}) => (
          <Ionicons color={color} size={size} name="close-circle-outline" />
        )}
      />
    </BottomSheetWrapper>
  );
};

const ProjectListItem = ({
  isSelected,
  onPress,
  color,
  label,
  testID,
}: {
  onPress: () => void;
  isSelected: boolean;
  color: string;
  label: string;
  testID: string;
}) => {
  return (
    <ColorCard
      testID={testID}
      onPress={onPress}
      borderColor={isSelected ? COMAPEO_BLUE : undefined}
      backgroundColor={color}>
      <View
        style={{
          padding: 20,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 20,
        }}>
        <View style={{flex: 1}}>
          <HeaderText variant="header4">{label}</HeaderText>
        </View>
        {isSelected && <CheckMark width={24} height={24} />}
      </View>
    </ColorCard>
  );
};
