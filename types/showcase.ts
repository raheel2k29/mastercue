import { CueConfiguration } from './cue';

export interface ShowcaseSpecs {
  shaftWood: string;
  shaftGrade?: string;
  length: string;
  weight: string;
  tipSize: string;
  tipType?: string;
  ferrule?: string;
  buttWood: string;
  joint: string;
  splices?: string;
  veneers?: string;
  engraving?: string;
  caseName?: string;
}

export interface ShowcaseCue {
  id: string;
  title: string;
  subtitle?: string;
  description: string;
  imageUrl: string;
  galleryImages?: string[];
  playerName?: string;
  dateCrafted?: string;
  tags?: string[];
  isFeatured?: boolean;
  specs: ShowcaseSpecs;
  cueConfig?: Partial<CueConfiguration>;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateShowcasePayload {
  title: string;
  subtitle?: string;
  description: string;
  imageUrl: string;
  galleryImages?: string[];
  playerName?: string;
  dateCrafted?: string;
  tags?: string[];
  isFeatured?: boolean;
  specs: ShowcaseSpecs;
  cueConfig?: Partial<CueConfiguration>;
}
