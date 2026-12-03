import { Outlet } from "react-router";
import NavBar from "./NavBar";

const Layout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <NavBar />
      {/* pt-16: the header is fixed and 16 (4rem) tall, so push the page down below it */}
      <main className="w-full pt-16 flex-1">
        <Outlet />
      </main>
      <footer className="w-full bg-surface-container-low border-t-2 border-on-surface py-space-lg">
        <div className="max-w-7xl mx-auto px-margin text-center font-body-sm text-body-sm text-on-surface-variant">
          © {new Date().getFullYear()} PixelBoard. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default Layout;
