import {
  Observation as SchemaObservation,
  Track as SchemaTrack,
} from '@comapeo/schema';

// Core's read hooks add createdBy, which the schema types don't include
type Observation = SchemaObservation & {createdBy?: string};
type Track = SchemaTrack & {createdBy?: string};

export type ListRow =
  | {type: 'track'; track: Track}
  | {type: 'observation'; observation: Observation; track?: Track};

export type ListSection = {date: string; data: ListRow[]};

const newestFirst = (a: {createdAt: string}, b: {createdAt: string}) =>
  a.createdAt < b.createdAt ? 1 : -1;

const isSameDay = (a: string, b: string) =>
  new Date(a).toDateString() === new Date(b).toDateString();

/**
 * Lists observations and tracks newest first, each track followed by its
 * observations, and starts a new section whenever the day changes.
 */
export function buildListSections(
  observations: Observation[],
  tracks: Track[],
): ListSection[] {
  const observationIdsInTracks = new Set(
    tracks.flatMap(track => track.observationRefs.map(ref => ref.docId)),
  );

  const rows = [
    ...observations.filter(o => !observationIdsInTracks.has(o.docId)),
    ...tracks,
  ]
    .sort(newestFirst)
    .flatMap((item): ListRow[] => {
      if (item.schemaName === 'observation') {
        return [{type: 'observation', observation: item}];
      }
      const trackObservations = observations
        .filter(o => item.observationRefs.some(ref => ref.docId === o.docId))
        .sort(newestFirst);
      return [
        {type: 'track', track: item},
        ...trackObservations.map(observation => ({
          type: 'observation' as const,
          observation,
          track: item,
        })),
      ];
    });

  const sections: ListSection[] = [];
  for (const row of rows) {
    const createdAt =
      row.type === 'track' ? row.track.createdAt : row.observation.createdAt;
    const lastSection = sections[sections.length - 1];
    if (lastSection && isSameDay(lastSection.date, createdAt)) {
      lastSection.data.push(row);
    } else {
      sections.push({date: createdAt, data: [row]});
    }
  }
  return sections;
}
