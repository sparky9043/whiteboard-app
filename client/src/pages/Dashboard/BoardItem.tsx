import type { Board } from "../../types/boards.types";

interface BoardItemProps {
  board: Board,
}

const formatDate = (isoString: string) => {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const BoardItem = ({ board }: BoardItemProps) => {
  return (
    <li>
      {board.title} (created <time dateTime={board.createdAt}>{formatDate(board.createdAt)}</time>)
    </li>
  );
};

export default BoardItem;