import { Link, Outlet } from "react-router";

const Dashboard = () => {
  return (
    <div>
      <h1>dashboard page</h1>
      <div>
        <ul>
          <li>
            <Link to="boards">View Board</Link>
          </li>
          <li>
            Filler #2
          </li>
          <li>
            Filler #3
          </li>
        </ul>
      </div>
      <div>
        <Outlet />
      </div>
    </div>
  );
};

export default Dashboard;