import { AltitudeLimit } from '@shared/models/altitude-limits.model';
import { Comment, Phenophase, PhenophaseGroup, Species } from '@shared/models/masterdata.model';
import { Observation } from '@shared/models/observation.model';

export interface SpeciesPhenophaseObservations {
  treeId?: string;
  species: Species;
  phenophaseObservations: PhenophaseObservation[];
}

export interface PhenophaseObservation {
  phenophase: Phenophase;
  limits: AltitudeLimit;
  observation: Observation | null;
  availableComments: Comment[];
}

export interface PhenophaseObservationsGroup {
  phenophaseGroup: PhenophaseGroup;
  phenophaseObservations: PhenophaseObservation[];
  hasObservations: boolean;
}
