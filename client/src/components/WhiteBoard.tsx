import { Stage, Layer, Line } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Tool } from '../types/boards.types';
import type { LineData } from '../types/boards.types';
import { useRef, useState } from 'react';

// A fixed drawing area, so the board fits on the page instead of being sized from the window
const BOARD_WIDTH = 800;
const BOARD_HEIGHT = 500;

const getTimestampNow = () => new Date(Date.now()).toISOString();

const WhiteBoard = () => {
  const [tool, setTool] = useState<Tool>('pen');
  const [lines, setLines] = useState<LineData[]>([]);
  const isDrawing = useRef<boolean>(false);
  const [penColor, setPenColor] = useState<string>('#000000');
  const [penWidth, setPenWidth] = useState<number>(3);

  const handleMouseDown = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    isDrawing.current = true;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;

    setLines((prevLines) => [...prevLines,
      {
        tool,
        points: [pos.x, pos.y],
        color: penColor,
        width: penWidth,
        createdAt: getTimestampNow(),
      }
    ]);
  };

  const handleMouseMove = (e: KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!isDrawing.current) {
      return;
    }

    const stage = e.target.getStage();
    const point = stage?.getPointerPosition();
    if (!point) return;

    setLines((prevLines) => {
      const lastLine = prevLines[prevLines.length - 1];
      if (!lastLine) return prevLines;

      // immutably add the new point
      const updatedLine: LineData = {
        ...lastLine,
        points: lastLine.points.concat([point.x, point.y]),
        createdAt: getTimestampNow(),
      };

      return [...prevLines.slice(0, -1), updatedLine];
    });
  };

  const handleMouseUp = () => {
    if (isDrawing.current) {
      isDrawing.current = false;
    }
  };

  const handleClearWhiteBoard = () => {
    setLines([] satisfies LineData[]);
  };

  const handleUndo = () => {
    setLines((prevLines) => prevLines.length ? prevLines.slice(0, prevLines.length - 1) : prevLines);
  };

  return (
    <div>
      <div className='flex p-2 gap-4'>
        <button
          className="px-2 rounded-md bg-stone-200 active:bg-stone-300 cursor-pointer shadow shadow-stone-600"
          onClick={handleClearWhiteBoard}
        >
          clear
        </button>
        <select
          aria-label="Tool"
          value={tool}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
            setTool(e.target.value as Tool);
          }}
          >
          <option value="pen">Pen</option>
          <option value="eraser">Eraser</option>
        </select>
        <button type="button" onClick={handleUndo}>undo</button>
        <div className="flex flex-col gap-2 justify-center items-center">
          <label htmlFor="color">Pen Color</label>
          <input
            className="shadow shadow-stone-500"
            id="color"
            type="color"
            value={penColor}
            onChange={(e) => setPenColor(e.target.value)}
            />
        </div>
        <span className="flex flex-col gap-4 justify-center items-center">
          <label htmlFor="width">Pen Width {penWidth}</label>
          <input
            id="width"
            type="range"
            min="1"
            max="10"
            value={String(penWidth)}
            onChange={(e) => setPenWidth(Number(e.target.value))}
          />
        </span>
      </div>
      <div style={{ border: '1px solid #ccc', width: BOARD_WIDTH, height: BOARD_HEIGHT }}>
        <Stage
          width={BOARD_WIDTH}
          height={BOARD_HEIGHT}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          // Stop drawing when the mouse leaves the board, or a release outside it is missed
          // and the line keeps following the mouse when it comes back
          onMouseLeave={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
        >
          <Layer>
            {/* <Text text="Just start drawing" x={5} y={30} /> */}
            {lines.map((line, i) => (
              <Line
                key={i}
                points={line.points}
                stroke={line.color}
                strokeWidth={line.width}
                tension={0.5}
                lineCap="round"
                lineJoin="round"
                globalCompositeOperation={
                  line.tool === 'eraser' ? 'destination-out' : 'source-over'
                }
              />
            ))}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};

export default WhiteBoard;
