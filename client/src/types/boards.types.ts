export type Tool = 'pen' | 'eraser';

export interface Board {
  id: string;
  title: string;
  ownerId: string | null;
  createdAt: string;
}

// What POST /api/boards accepts. Leave title out to get "Untitled board".
export interface NewBoard {
  title?: string;
}

export interface LineData {
  tool: Tool;
  points: number[];
  color: string;
  width: number;
  createdAt: string;
}
