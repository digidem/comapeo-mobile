import {View, StyleSheet} from 'react-native';
import {BLUE_GREY} from '../../lib/styles';
import {Field, Observation} from '@comapeo/schema';
import {BodyText} from '../../sharedComponents/Text/BodyText';
import {defineMessages, useIntl} from 'react-intl';
import {getFieldAnswerText} from '../../sharedComponents/FormattedData';

const m = defineMessages({
  notSpecified: {
    id: 'screens.Observation.ObservationView.notSpecified',
    defaultMessage: 'Not specified',
    description:
      'Placeholder text for fields on an observation which are not answered',
  },
});

export const FieldDetails = ({
  fields,
  tags,
}: {
  fields: Field[];
  tags: Observation['tags'];
}) => {
  const {formatMessage, formatDate} = useIntl();

  return (
    <View style={styles.card}>
      {fields.map(field => {
        const answers = getFieldAnswerText({
          tagValue: tags[field.tagKey],
          fieldOptions: field.options,
          formatDate,
        });
        return (
          <View key={field.docId} style={styles.field}>
            <BodyText variant="tinyMeta" weight={500}>
              {field.label}
            </BodyText>
            <BodyText style={styles.answer}>
              {answers || formatMessage(m.notSpecified)}
            </BodyText>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: 20,
    gap: 20,
    borderWidth: 0.5,
    borderColor: BLUE_GREY,
    borderRadius: 6,
  },
  field: {
    gap: 10,
    paddingBottom: 15,
  },
  answer: {
    lineHeight: 19,
  },
});
