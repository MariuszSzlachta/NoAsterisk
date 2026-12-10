import { computeDictionariesEtag } from '@dictionaries/presentation/compute-dictionaries-etag';

describe('computeDictionariesEtag', () => {
  it('returns a quoted MD5 digest for grouped dictionaries', () => {
    expect(
      computeDictionariesEtag({
        firstNames: [],
        surnames: [],
        merchants: [],
        cities: [],
        phrases: [],
      }),
    ).toBe('"6bf7288c1825182936ac2200b660eb68"');
  });

  it('returns a quoted MD5 digest for a type subset', () => {
    expect(computeDictionariesEtag(['jan'])).toBe(
      '"502c23c9792fd73098d01e531e0b3d71"',
    );
  });
});
