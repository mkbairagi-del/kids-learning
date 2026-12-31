import type { Activity, Lang, Pack } from '../engine/types';
export interface TemplateProps {
  activity: Activity;
  pack: Pack;
  lang: Lang;
  solved: boolean;
  wrong: Set<string>;
  onChoose: (choice: string) => void;
}
