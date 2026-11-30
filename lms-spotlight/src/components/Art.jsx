// Original isometric artwork in the logo colours.
const edge = { fill: "none", strokeWidth: 1.5, strokeLinejoin: "round" };

/** A flat diamond (an isometric square) centred on x, y. */
const Tile = ({ x, y, w, ...rest }) => <path d={`M${x} ${y - w / 4}L${x + w / 2} ${y}L${x} ${y + w / 4}L${x - w / 2} ${y}Z`} {...rest} />;

export function HeroArt({ glyph }) {
  return (
    <svg viewBox="0 0 460 340" className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#25bdf8" /><stop offset="0.55" stopColor="#1f5cf2" /><stop offset="1" stopColor="#1a1f86" /></linearGradient>
        <linearGradient id="line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1f5cf2" /><stop offset="1" stopColor="#25bdf8" /></linearGradient>
      </defs>
      <g className="iso-drop" style={{ "--delay": "60ms" }}>
        <Tile x={250} y={252} w={340} {...edge} stroke="url(#line)" />
        <Tile x={64} y={236} w={44} {...edge} stroke="url(#line)" />
        <Tile x={420} y={196} w={34} {...edge} stroke="url(#line)" />
        <Tile x={382} y={298} w={22} {...edge} stroke="url(#line)" />
      </g>
      {/* laptop base */}
      <g className="iso-drop" style={{ "--delay": "160ms" }}>
        <path d="M118 224L262 152L394 214L250 290Z" fill="#2b3796" />
        <path d="M118 224L250 290V302L118 236Z" fill="#171c5c" />
        <path d="M250 290L394 214V226L250 302Z" fill="#1f2776" />
        {[0, 1, 2, 3, 4].map((row) => [0, 1, 2, 3, 4, 5, 6].map((col) => (
          <path key={`${row}-${col}`} d={`M${172 + col * 17 + row * 14} ${222 - col * 8.5 + row * 7}l11 -5.5l9 4.5l-11 5.5Z`} fill={(row + col) % 5 === 0 ? "#38c6fb" : "#10143f"} />
        )))}
      </g>
      {/* screen */}
      <g className="iso-drop" style={{ "--delay": "300ms" }}>
        <path d="M262 152L394 214L426 76L294 18Z" fill="#10143f" />
        <path d="M273 143L389 197L416 82L300 31Z" fill="url(#screen)" />
        {[[0, 54], [1, 34], [2, 66], [3, 42], [4, 58], [5, 28]].map(([i, len]) => (
          <path key={i} d={`M${296 - i * 3.6 + (i % 3) * 7} ${52 + i * 15 + (i % 3) * 3}l${len} ${len * 0.45}`} stroke="#fff" strokeOpacity={i % 2 ? 0.55 : 0.9} strokeWidth="4" strokeLinecap="round" />
        ))}
        {glyph ? <text x="372" y="150" fontSize="38" fontWeight="700" fill="#fff" fillOpacity="0.92" textAnchor="middle" transform="skewY(24) translate(0 -165)">{glyph}</text> : null}
      </g>
      {/* cup */}
      <g className="iso-drop" style={{ "--delay": "440ms" }}>
        <path d="M74 126v52c0 9 13 16 29 16s29-7 29-16v-52Z" fill="url(#screen)" />
        <ellipse cx="103" cy="126" rx="29" ry="14" fill="#25bdf8" />
        <ellipse cx="103" cy="126" rx="21" ry="9" fill="#10143f" />
        <path d="M100 104c-12-14 14-22 2-40M118 108c-8-10 8-16 1-28" stroke="#9fd9ff" strokeOpacity="0.7" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </g>
    </svg>
  );
}

/** Small thumbnail: the course icon standing on an isometric platform. */
export function CourseThumb({ course, icon: Icon, className = "" }) {
  return (
    <span className={`hue relative grid shrink-0 place-items-center overflow-hidden rounded-md bg-(--c) ${className}`} style={{ "--cl": course.color[0], "--cd": course.color[0] }}>
      <svg viewBox="0 0 80 80" className="absolute inset-0 size-full" aria-hidden="true">
        <path d="M40 40L68 54L40 68L12 54Z" fill="#fff" fillOpacity="0.22" />
        <path d="M12 54L40 68V74L12 60Z" fill="#000" fillOpacity="0.28" />
        <path d="M40 68L68 54V60L40 74Z" fill="#000" fillOpacity="0.16" />
        <path d="M64 14l8 4-8 4-8-4Z" fill="none" stroke="#fff" strokeOpacity="0.5" />
      </svg>
      <Icon size={28} className="relative -mt-2.5 text-white drop-shadow-[0_6px_6px_rgba(0,0,0,0.35)] transition-transform duration-300 ease-out-strong group-hover:-translate-y-1 motion-reduce:transition-none" aria-hidden="true" />
    </span>
  );
}
