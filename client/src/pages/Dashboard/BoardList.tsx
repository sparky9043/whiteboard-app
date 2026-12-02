import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import boardsService from "../../services/boards.service";

const formatDate = (isoString: string) => {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const BoardList = () => {
  const { data: boards, isPending, isError, error } = useQuery({
    queryKey: ['boards'],
    queryFn: boardsService.getBoards,
  });

  if (isPending) {
    return <p>Loading boards...</p>;
  }

  if (isError) {
    const message = axios.isAxiosError<{ error: { message: string } }>(error) && error.response
      ? error.response.data.error.message
      : error.message;
    return <p role="alert">{message}</p>;
  }

  if (boards.length === 0) {
    return <p>You don't have any boards yet.</p>;
  }

  return (
    <ul>
      {boards.map((board) => (
        <li key={board.id}>
          {board.title} (created <time dateTime={board.createdAt}>{formatDate(board.createdAt)}</time>)
        </li>
      ))}
    </ul>
  );
};

export default BoardList;