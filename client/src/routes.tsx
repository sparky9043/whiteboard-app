import Home from "./pages/Home";
import type { RouteObject } from "react-router";

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Home />,
  },
];

export default routes;