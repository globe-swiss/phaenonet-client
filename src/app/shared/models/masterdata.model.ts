import { SourceType } from '@shared/models/source-type.model';

export interface MasterdataLike {
  id: string;
  de: string;
}

export interface SortedMasterdataLike extends MasterdataLike {
  seq: number;
}

export type Comment = SortedMasterdataLike;
export type Description = SortedMasterdataLike;
export type Distance = SortedMasterdataLike;
export type Exposition = SortedMasterdataLike;
export type Forest = SortedMasterdataLike;
export type Habitat = SortedMasterdataLike;
export type Irrigation = SortedMasterdataLike;
export type PhenophaseGroup = SortedMasterdataLike;
export type Shade = SortedMasterdataLike;

export interface Species extends MasterdataLike {
  sources: SourceType[];
}

export interface Phenophase extends SortedMasterdataLike {
  description_de: string;
  group_id: string;
  comments?: string[];
}
