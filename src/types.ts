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

export interface Tech {
  name: string;
  projects: ProjectId[];
}

export interface TechArea {
  title: string;
  techs: Tech[];
}
