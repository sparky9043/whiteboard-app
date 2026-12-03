import { useEffect, useState } from "react";
import Icon from "./Icon";

// The design's colours
const palette = [
  { name: 'Cobalt Blue', hex: '#004ac6' },
  { name: 'Warm Coral', hex: '#fd6a49' },
  { name: 'Warm Amber', hex: '#ffb95f' },
  { name: 'Charcoal Ink', hex: '#1b1b21' },
];

const COLS = 16;
const ROWS = 8;
const EMPTY = '#ffffff';

// The design's starting picture: "row,col" → colour
const presetPattern: Record<string, string> = {
  '2,2': '#004ac6', '2,3': '#004ac6', '3,2': '#004ac6',
  '2,12': '#fd6a49', '2,13': '#fd6a49', '3,13': '#fd6a49',
  '4,6': '#ffb95f', '4,7': '#ffb95f', '4,8': '#ffb95f', '4,9': '#ffb95f',
  '5,6': '#ffb95f', '5,9': '#ffb95f',
  '6,7': '#1b1b21', '6,8': '#1b1b21',
};

const startingCells = () =>
  Array.from({ length: ROWS * COLS }, (_, i) => presetPattern[`${Math.floor(i / COLS)},${i % COLS}`] ?? EMPTY);

// A small pixel-art toy for the home page (not saved anywhere)
const PixelPreview = () => {
  const [cells, setCells] = useState<string[]>(startingCells);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState(palette[0].hex);
  const [isDrawing, setIsDrawing] = useState(false);

  // Stop painting when the mouse button is released anywhere on the page
  useEffect(() => {
    const stop = () => setIsDrawing(false);
    document.addEventListener('mouseup', stop);
    return () => document.removeEventListener('mouseup', stop);
  }, []);

  const paint = (index: number) => {
    setCells((prev) => prev.map((cell, i) => (i === index ? (tool === 'eraser' ? EMPTY : color) : cell)));
  };

  const toolClass = (active: boolean) =>
    `inline-flex items-center gap-space-xs font-label-md text-label-md px-space-sm py-space-xs shadow-pixel-sm ${
      active ? 'bg-primary text-on-primary' : 'bg-surface-container-lowest text-on-surface'
    }`;

  return (
    <div id="canvas-preview" className="w-full max-w-3xl bg-surface-container-lowest p-space-lg shadow-pixel-lg mt-space-md">
      <div className="flex flex-wrap items-center justify-between gap-space-md mb-space-md bg-surface-container-low p-space-sm">
        <div className="flex items-center gap-space-sm">
          <button type="button" aria-pressed={tool === 'pen'} className={toolClass(tool === 'pen')} onClick={() => setTool('pen')}>
            <Icon name="edit" className="text-[16px]" />
            <span>Pen</span>
          </button>
          <button type="button" aria-pressed={tool === 'eraser'} className={toolClass(tool === 'eraser')} onClick={() => setTool('eraser')}>
            <Icon name="ink_eraser" className="text-[16px]" />
            <span>Erase</span>
          </button>
        </div>
        <div className="flex items-center gap-space-sm">
          {palette.map((swatch) => (
            <button
              key={swatch.hex}
              type="button"
              aria-label={swatch.name}
              aria-pressed={color === swatch.hex}
              className={`w-6 h-6 shadow-pixel-sm transition-transform ${color === swatch.hex ? 'scale-110' : ''}`}
              style={{ backgroundColor: swatch.hex }}
              onClick={() => { setColor(swatch.hex); setTool('pen'); }}
            />
          ))}
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-space-xs bg-surface-container-lowest text-on-surface-variant hover:text-on-surface font-label-md text-label-md px-space-sm py-space-xs shadow-pixel-sm"
          onClick={() => setCells(Array<string>(ROWS * COLS).fill(EMPTY))}
        >
          <Icon name="delete_sweep" className="text-[16px]" />
          <span>Clear</span>
        </button>
      </div>
      <div
        className="grid gap-1 bg-surface-container p-space-md select-none cursor-crosshair"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
      >
        {cells.map((cell, i) => (
          <div
            key={i}
            className="aspect-square transition-colors duration-75 hover:opacity-80"
            style={{ backgroundColor: cell }}
            onMouseDown={(e) => { e.preventDefault(); setIsDrawing(true); paint(i); }}
            onMouseEnter={() => { if (isDrawing) paint(i); }}
          />
        ))}
      </div>
      <div className="flex items-center justify-between mt-space-md text-on-surface-variant font-label-sm text-label-sm">
        <span>CLICK OR DRAG TO DRAW PIXELS</span>
        <span className="inline-flex items-center gap-space-xs">
          <span className="w-2 h-2 bg-primary inline-block" />
          <span>LIVE PREVIEW</span>
        </span>
      </div>
    </div>
  );
};

export default PixelPreview;
