import { Link } from "react-router";
import type { Board } from "../../types/boards.types";
import formatDate from "../../utils/formatDate";

interface BoardItemProps {
  board: Board,
}

const BoardItem = ({ board }: BoardItemProps) => {
  return (
    <li>
      <Link to={`/dashboard/boards/${board.id}`}>{board.title}</Link>
      {' '}(created <time dateTime={board.createdAt}>{formatDate(board.createdAt)}</time>)
    </li>
  );
};

export default BoardItem;
