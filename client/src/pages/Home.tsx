import { Link } from "react-router";
import Icon from "../components/Icon";
import PixelPreview from "../components/PixelPreview";

const Home = () => {
  return (
    <section className="w-full max-w-5xl mx-auto px-margin py-space-xl flex flex-col items-center text-center">
      <div className="inline-flex items-center gap-space-sm bg-primary-fixed text-on-primary-fixed px-space-md py-space-xs mb-space-lg shadow-[3px_3px_0px_#1b1b21]">
        <Icon name="grid_on" className="text-[16px]" />
        <span className="font-label-md text-label-md uppercase">8-Bit Collaborative Canvas</span>
      </div>
      <h1 className="font-display-lg text-display-lg text-on-surface mb-space-md tracking-tight">
        Welcome to PixelBoard
      </h1>
      <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mb-space-xl">
        Sketch, diagram, and collaborate with your team on a crisp, distraction-free pixel canvas.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-space-md mb-space-xl">
        <Link
          to="/dashboard/boards"
          className="pixel-button inline-flex items-center gap-space-sm bg-primary text-on-primary font-label-lg text-label-lg px-space-lg py-space-md"
        >
          <Icon name="brush" className="text-[20px]" />
          <span>Start Drawing</span>
        </Link>
        <Link
          to="/login"
          className="pixel-button inline-flex items-center gap-space-sm bg-surface-container-lowest text-on-surface font-label-lg text-label-lg px-space-lg py-space-md"
        >
          <span>Sign In</span>
          <Icon name="arrow_forward" className="text-[18px]" />
        </Link>
      </div>
      <PixelPreview />
    </section>
  );
};

export default Home;
