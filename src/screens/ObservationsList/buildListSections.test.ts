import {Observation, Track} from '@comapeo/schema';
import {buildListSections, ListSection} from './buildListSections';

const at = (month: number, day: number, hour: number) =>
  new Date(2026, month - 1, day, hour).toISOString();

const observation = (docId: string, createdAt: string) =>
  ({schemaName: 'observation', docId, createdAt}) as Observation;

const track = (docId: string, createdAt: string, observationIds: string[]) =>
  ({
    schemaName: 'track',
    docId,
    createdAt,
    observationRefs: observationIds.map(id => ({docId: id, versionId: id})),
  }) as Track;

const rowIds = (sections: ListSection[]) =>
  sections.map(section =>
    section.data.map(row =>
      row.type === 'track' ? row.track.docId : row.observation.docId,
    ),
  );

describe('buildListSections', () => {
  it('groups observations by day, newest first', () => {
    const sections = buildListSections(
      [
        observation('older', at(7, 9, 10)),
        observation('newest', at(7, 10, 18)),
        observation('newer', at(7, 10, 12)),
      ],
      [],
    );

    expect(rowIds(sections)).toEqual([['newest', 'newer'], ['older']]);
  });

  it('lists a track’s observations after the track, and only there', () => {
    const sections = buildListSections(
      [
        observation('standalone', at(7, 10, 18)),
        observation('inTrack', at(7, 10, 12)),
      ],
      [track('track', at(7, 10, 14), ['inTrack'])],
    );

    expect(rowIds(sections)).toEqual([['standalone', 'track', 'inTrack']]);
    expect(sections[0]?.data[2]).toMatchObject({track: {docId: 'track'}});
  });

  it('continues a track under the next date header', () => {
    const sections = buildListSections(
      [
        observation('animal', at(7, 10, 12)),
        observation('cave', at(7, 9, 12)),
        observation('oilSpill', at(7, 9, 11)),
      ],
      [track('path', at(7, 10, 14), ['animal', 'cave'])],
    );

    expect(rowIds(sections)).toEqual([
      ['path', 'animal'],
      ['cave', 'oilSpill'],
    ]);
  });
});
