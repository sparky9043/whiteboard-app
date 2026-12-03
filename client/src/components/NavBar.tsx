import { Link, NavLink } from "react-router";
import Icon from "./Icon";

// NavLink calls this with isActive, so the current page's link gets the blue "selected" style
const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive
    ? 'font-label-lg text-label-lg bg-primary text-on-primary px-space-sm py-space-xs transition-colors'
    : 'font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors';

const NavBar = () => {
  return (
    <header className="fixed top-0 w-full z-50 bg-surface-container-lowest border-b-2 border-on-surface">
      <div className="h-16 max-w-7xl mx-auto px-margin flex items-center justify-between">
        <Link to="/" className="font-headline-sm text-headline-sm tracking-tight uppercase text-on-surface">
          PixelBoard
        </Link>
        <div className="flex items-center gap-gutter">
          <nav className="flex items-center gap-space-lg">
            <NavLink to="/" className={navLinkClass}>Home</NavLink>
            <NavLink to="/login" className={navLinkClass}>Login</NavLink>
          </nav>
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <Icon name="person" className="text-on-primary text-[18px]" />
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavBar;
