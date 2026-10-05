export interface CaptchaImage {
  id: string;
  url: string;
  word: string;
}

export type StageResult =
  | { kind: 'text'; text: string }
  | {
      kind: 'images';
      images: CaptchaImage[];
      selectedIds: string[];
      solutionIds: string[];
      solutionWord: string;
    };
