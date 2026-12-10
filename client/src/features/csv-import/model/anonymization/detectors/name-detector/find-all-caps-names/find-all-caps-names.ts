import { CAPS_SEPARATOR_PATTERN } from '#features/csv-import/model/anonymization/detectors/name-detector/constants/caps-separator-pattern';
import { createAllCapsWordPattern } from '#features/csv-import/model/anonymization/detectors/name-detector/create-all-caps-word';
import type { CapsWord } from '#features/csv-import/model/anonymization/detectors/name-detector/find-all-caps-names/caps-word';
import type { MatchCandidate } from '#features/csv-import/model/anonymization/detectors/name-detector/match-candidate';

export const findAllCapsNames = (text: string): readonly MatchCandidate[] => {
  const words: readonly CapsWord[] = Array.from(
    text.matchAll(createAllCapsWordPattern()),
    (m) => ({ word: m[0], start: m.index }),
  );

  return words.reduce<readonly MatchCandidate[]>((acc, a, i) => {
    const b = words[i + 1];
    if (b === undefined) {
      return acc;
    }

    const betweenAB = text.slice(a.start + a.word.length, b.start);
    if (!CAPS_SEPARATOR_PATTERN.test(betweenAB)) {
      return acc;
    }

    const twoWord: MatchCandidate = {
      original: text.slice(a.start, b.start + b.word.length),
      index: a.start,
    };

    const c = words[i + 2];
    const threeWordCandidates: readonly MatchCandidate[] =
      c !== undefined &&
      CAPS_SEPARATOR_PATTERN.test(text.slice(b.start + b.word.length, c.start))
        ? [
            {
              original: text.slice(a.start, c.start + c.word.length),
              index: a.start,
            },
          ]
        : [];

    return [...acc, twoWord, ...threeWordCandidates];
  }, []);
};
