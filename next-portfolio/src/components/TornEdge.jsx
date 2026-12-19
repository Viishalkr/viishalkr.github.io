// A jagged torn-paper edge. Place it at the top of a section and give it the
// colour of that section, so the section looks torn out of the one above.
const PATHS = [
  "M0 30 L0 14 L38 18 L71 9 L104 16 L140 6 L178 15 L205 8 L246 17 L283 5 L318 13 L352 7 L391 18 L427 9 L466 15 L501 4 L540 14 L572 8 L611 17 L649 6 L684 15 L720 9 L757 18 L795 7 L830 14 L866 5 L905 16 L941 8 L978 15 L1012 6 L1050 17 L1088 9 L1122 14 L1160 5 L1200 13 L1200 30 Z",
  "M0 30 L0 10 L33 17 L69 6 L102 14 L137 8 L171 18 L210 7 L244 13 L280 4 L316 16 L353 9 L389 15 L424 6 L462 17 L498 8 L533 14 L569 5 L606 16 L643 9 L679 18 L714 7 L752 13 L788 4 L824 15 L861 8 L897 17 L934 6 L969 14 L1006 9 L1043 18 L1079 7 L1115 15 L1152 5 L1200 12 L1200 30 Z",
];

export default function TornEdge({ className = "text-paper", flip = false, variant = 0 }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 30"
      preserveAspectRatio="none"
      className={`absolute left-0 w-full h-5 md:h-7 pointer-events-none ${flip ? "top-full rotate-180" : "bottom-full"} ${className}`}
    >
      <path d={PATHS[variant % PATHS.length]} fill="currentColor" />
    </svg>
  );
}
