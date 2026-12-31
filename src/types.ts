export type ProjectId = 'omazoku' | 'briefcite' | 'pokemon' | 'exa' | 'symsocial' | 'portfolio';

export interface Project {
  id: ProjectId;
  title: string;
  status: string;
  description: string;
  liveUrl?: string;
  liveLabel?: string;
  codeUrl?: string;
  points: string[];
  stack: { label: string; value: string }[];
}

/** Destino del circuito del inicio. `probe` es una imagen pública del propio proyecto. */
export interface Destination {
  id: 'omazoku' | 'pokemon' | 'portfolio';
  title: string;
  probe: string;
}

export interface Tech {
  name: string;
  projects: ProjectId[];
}
