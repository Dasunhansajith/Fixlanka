function TechniciansWorkingAnimation() {
  return (
    <div className="work-stage" aria-label="Technicians at work animation">
      <svg
        className="work-svg"
        viewBox="0 0 520 148"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Animated technicians repairing pipes, electrical panels, and gears"
      >
        {/* Soft workshop floor line */}
        <rect x="16" y="132" width="488" height="5" rx="2.5" fill="#DCE3EC" />

        {/* Rotating background gears */}
        <g className="anim-gear-cw" style={{ transformOrigin: '260px 50px' }}>
          <circle cx="260" cy="50" r="19" stroke="#CBD5E1" strokeWidth="6" strokeDasharray="7 5" />
          <circle cx="260" cy="50" r="7.5" fill="#F5F7FA" stroke="#94A3B8" strokeWidth="3" />
        </g>
        <g className="anim-gear-ccw" style={{ transformOrigin: '291px 74px' }}>
          <circle cx="291" cy="74" r="12.5" stroke="#F4A62A" strokeWidth="4.5" strokeDasharray="5 4" opacity="0.8" />
          <circle cx="291" cy="74" r="4.5" fill="#F5F7FA" />
        </g>

        {/* 1. PLUMBER ON LEFT */}
        <g>
          <path d="M114 132V96H142" stroke="#64748B" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="114" cy="96" r="6" fill="#94A3B8" />
          <path
            className="anim-drop"
            d="M142 103C142 103 146 109 146 112C146 114.2 144.2 116 142 116C139.8 116 138 114.2 138 112C138 109 142 103 142 103Z"
            fill="#38BDF8"
          />

          <rect x="64" y="74" width="32" height="44" rx="10" fill="#123B63" />
          <rect x="64" y="116" width="13" height="16" rx="4" fill="#0F2E4D" />
          <rect x="83" y="116" width="13" height="16" rx="4" fill="#0F2E4D" />
          <circle cx="80" cy="54" r="13" fill="#FDBA74" />
          <path d="M66 50C66 41 72 36 80 36C88 36 94 41 94 50H66Z" fill="#123B63" />
          <rect x="64" y="48" width="35" height="4.5" rx="2.2" fill="#0C2A48" />

          <g className="anim-wrench" style={{ transformOrigin: '90px 84px' }}>
            <path d="M88 83L115 90" stroke="#1E4E79" strokeWidth="8" strokeLinecap="round" />
            <path d="M112 89L131 80" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" />
            <circle cx="133" cy="79" r="6" fill="#DC2626" />
            <circle cx="135" cy="78" r="2.5" fill="#F5F7FA" />
          </g>
        </g>

        {/* 2. MECHANIC IN CENTER */}
        <g>
          <rect x="276" y="102" width="44" height="30" rx="6" fill="#334155" />
          <rect x="282" y="108" width="32" height="8" rx="3" fill="#475569" />

          <rect x="234" y="70" width="36" height="48" rx="11" fill="#F4A62A" />
          <rect x="238" y="88" width="28" height="30" rx="6" fill="#123B63" />
          <rect x="236" y="116" width="14" height="16" rx="4" fill="#0F2E4D" />
          <rect x="255" y="116" width="14" height="16" rx="4" fill="#0F2E4D" />

          <circle cx="252" cy="49" r="14" fill="#FDBA74" />
          <path d="M237 45C237 36 244 30 252 30C260 30 267 36 267 45H237Z" fill="#16A36A" />
          <rect x="235" y="43" width="36" height="4.5" rx="2.2" fill="#128053" />

          <g className="anim-ratchet" style={{ transformOrigin: '262px 82px' }}>
            <path d="M262 82L289 95" stroke="#F4A62A" strokeWidth="8" strokeLinecap="round" />
            <path d="M287 95L300 104" stroke="#94A3B8" strokeWidth="5" strokeLinecap="round" />
          </g>

          <g className="anim-spark" style={{ transformOrigin: '302px 98px' }}>
            <path d="M302 89L304 95L310 96L304 99L302 105L300 99L294 96L300 95Z" fill="#F4A62A" />
          </g>
        </g>

        {/* 3. ELECTRICIAN ON RIGHT */}
        <g>
          <rect x="444" y="70" width="38" height="62" rx="6" fill="#1E293B" />
          <rect x="450" y="78" width="26" height="32" rx="4" fill="#0F172A" />
          <circle className="anim-led" cx="457" cy="85" r="3" fill="#16A36A" />
          <circle cx="468" cy="85" r="3" fill="#F4A62A" />
          <path
            className="anim-bolt"
            d="M464 92L458 100H463L461 107L468 98H463L464 92Z"
            fill="#FACC15"
          />

          <rect x="392" y="72" width="34" height="46" rx="10" fill="#123B63" />
          <rect x="394" y="74" width="30" height="36" rx="8" fill="#F4A62A" />
          <rect x="394" y="116" width="13" height="16" rx="4" fill="#0F2E4D" />
          <rect x="412" y="116" width="13" height="16" rx="4" fill="#0F2E4D" />

          <circle cx="409" cy="51" r="13.5" fill="#FDBA74" />
          <rect x="399" y="47" width="20" height="6" rx="3" fill="#E0F2FE" stroke="#123B63" strokeWidth="1.5" />
          <path d="M395 46C395 37 401 32 409 32C417 32 423 37 423 46H395Z" fill="#123B63" />
          <rect x="393" y="44" width="34" height="4.5" rx="2.2" fill="#0C2A48" />

          <g className="anim-drill" style={{ transformOrigin: '420px 84px' }}>
            <path d="M419 84L441 90" stroke="#F4A62A" strokeWidth="8" strokeLinecap="round" />
            <rect x="436" y="84" width="14" height="9" rx="2.5" fill="#FACC15" />
            <path d="M450 88H457" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        </g>
      </svg>
    </div>
  )
}

export default TechniciansWorkingAnimation
