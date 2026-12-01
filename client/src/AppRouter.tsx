import { createBrowserRouter } from "react-router";
import Home from "./pages/Home";

const AppRouter = createBrowserRouter([
  {
    path: '/',
    element: <Home />,
  },
]);

export default AppRouter;
