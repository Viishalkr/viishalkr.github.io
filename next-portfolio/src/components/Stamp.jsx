// Round rubber stamp with text running around the edge and a Devanagari mark
// in the middle.
export default function Stamp({ text = "OPEN FOR PROJECTS • DESIGN + VIDEO • 2026 • ", mark = "वि", className = "" }) {
  return (
    <div className={className} aria-hidden="true">
      <svg viewBox="0 0 120 120" className="spin-slow w-full h-full">
        <defs>
          <path id="stamp-circle" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" />
        </defs>
        <circle cx="60" cy="60" r="57" fill="none" stroke="currentColor" strokeWidth="2.5" />
        <circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <text className="font-mono" fontSize="10.5" fontWeight="700" letterSpacing="1.6" fill="currentColor">
          <textPath href="#stamp-circle">{text}</textPath>
        </text>
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-deva text-3xl md:text-4xl leading-none pt-1">
        {mark}
      </span>
    </div>
  );
}
