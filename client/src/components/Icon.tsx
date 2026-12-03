interface IconProps {
  name: string;
  className?: string;
}

// A Material Symbols icon. aria-hidden: the icon's name ("brush", "person") is only there to pick
// the glyph, so screen readers and tests should ignore it.
const Icon = ({ name, className = '' }: IconProps) => {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
};

export default Icon;
