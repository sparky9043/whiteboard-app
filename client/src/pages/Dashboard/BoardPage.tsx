import axios from "axios";
import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import boardsService from "../../services/boards.service";
import formatDate from "../../utils/formatDate";
import WhiteBoard from "../../components/WhiteBoard";

const BoardPage = () => {
  // The route is 'boards/:id', so React Router always gives this page an id
  const { id } = useParams() as { id: string };

  const { data: board, isPending, isError, error } = useQuery({
    queryKey: ['boards', id],
    queryFn: () => boardsService.getBoardById(id),
  });

  if (isPending) {
    return <p>Loading board...</p>;
  }

  if (isError) {
    const message = axios.isAxiosError<{ error: { message: string } }>(error) && error.response
      ? error.response.data.error.message
      : error.message;
    return (
      <div>
        <p role="alert">{message}</p>
        <Link to="/dashboard/boards">Back to your boards</Link>
      </div>
    );
  }

  return (
    <div>
      <h2>{board.title}</h2>
      <p>
        Created <time dateTime={board.createdAt}>{formatDate(board.createdAt)}</time>
      </p>
      <Link to="/dashboard/boards">Back to your boards</Link>
      <div><WhiteBoard /></div>
    </div>
  );
};

export default BoardPage;
