export type Tool = 'pen' | 'eraser';

export interface Board {
  id: string;
  title: string;
  ownerId: string | null;
  createdAt: string;
}

export interface LineData {
  tool: Tool;
  points: number[];
  color: string;
}
