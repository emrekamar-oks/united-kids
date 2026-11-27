// Pıtır: şirin bebek avatarı (SVG). Hareketler CSS'te (globals.css → .baby*).
// state: idle (hafif sallanır, göz kırpar), listening (kulak verir, halka),
// thinking (başını eğer), speaking (ağzı oynar).

export type AvatarState = "idle" | "listening" | "thinking" | "speaking";

export function BabyAvatar({ state }: { state: AvatarState }) {
  return (
    <div className={`baby-wrap baby-${state}`} aria-hidden>
      <span className="baby-ring" />
      <svg className="baby" viewBox="0 0 240 260" width="220" height="238">
        {/* gövde: tulum */}
        <g className="baby-body">
          <path d="M62 250 C62 190 86 168 120 168 C154 168 178 190 178 250 Z" fill="#FFC9DA" />
          <path d="M96 176 Q120 196 144 176" fill="none" stroke="#FF9EBB" strokeWidth="6" strokeLinecap="round" />
          <circle cx="120" cy="212" r="5" fill="#FF9EBB" />
          <circle cx="120" cy="232" r="5" fill="#FF9EBB" />
          {/* eller */}
          <g className="baby-hand-left">
            <circle cx="64" cy="214" r="15" fill="#FFDCC7" />
          </g>
          <g className="baby-hand-right">
            <circle cx="176" cy="214" r="15" fill="#FFDCC7" />
          </g>
        </g>

        {/* kafa */}
        <g className="baby-head">
          {/* kulaklar */}
          <circle cx="44" cy="104" r="16" fill="#FFDCC7" />
          <circle cx="196" cy="104" r="16" fill="#FFDCC7" />
          <circle cx="44" cy="104" r="8" fill="#FFC4AA" />
          <circle cx="196" cy="104" r="8" fill="#FFC4AA" />

          {/* yüz */}
          <circle cx="120" cy="104" r="78" fill="#FFDCC7" />

          {/* saç perçemi */}
          <path
            d="M112 30 C126 18 142 30 134 42 C128 50 116 46 120 38"
            fill="none"
            stroke="#8A5A3C"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M104 34 C100 26 106 20 112 22" fill="none" stroke="#8A5A3C" strokeWidth="5" strokeLinecap="round" />
          {/* kurdele */}
          <g className="baby-bow" transform="translate(150 40) rotate(18)">
            <path d="M0 0 L-22 -12 L-22 12 Z" fill="#FF7FA8" />
            <path d="M0 0 L22 -12 L22 12 Z" fill="#FF7FA8" />
            <circle cx="0" cy="0" r="7" fill="#FF5C93" />
          </g>

          {/* gözler */}
          <g className="baby-eyes">
            <g>
              <ellipse cx="90" cy="102" rx="13" ry="16" fill="#2B2350" />
              <circle cx="95" cy="95" r="5" fill="#fff" />
              <circle cx="86" cy="108" r="2.5" fill="#fff" />
            </g>
            <g>
              <ellipse cx="150" cy="102" rx="13" ry="16" fill="#2B2350" />
              <circle cx="155" cy="95" r="5" fill="#fff" />
              <circle cx="146" cy="108" r="2.5" fill="#fff" />
            </g>
          </g>

          {/* yanaklar */}
          <ellipse className="baby-cheek" cx="70" cy="130" rx="14" ry="9" fill="#FF9EBB" opacity="0.55" />
          <ellipse className="baby-cheek" cx="170" cy="130" rx="14" ry="9" fill="#FF9EBB" opacity="0.55" />

          {/* ağız: gülümseme + konuşurken açılan ağız */}
          <path className="baby-smile" d="M104 134 Q120 150 136 134" fill="none" stroke="#C2475F" strokeWidth="5" strokeLinecap="round" />
          <ellipse className="baby-mouth" cx="120" cy="140" rx="11" ry="9" fill="#C2475F" />
        </g>
      </svg>
    </div>
  );
}
