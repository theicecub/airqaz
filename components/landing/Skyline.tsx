// The same silhouette is reflected across the river. All detail is vector geometry.
export function Skyline() {
  return (
    <svg className="skyline" viewBox="0 0 1440 600" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#b8defb" />
          <stop offset=".62" stopColor="#e1f3ff" />
          <stop offset="1" stopColor="#f8fbff" />
        </linearGradient>
        <linearGradient id="water" x2=".1" y2="1">
          <stop stopColor="#7abcdf" />
          <stop offset="1" stopColor="#e3f5ff" />
        </linearGradient>
        <linearGradient id="glass" x2="1" y2=".2">
          <stop stopColor="#5293c4" />
          <stop offset=".5" stopColor="#d2eeff" />
          <stop offset="1" stopColor="#79add5" />
        </linearGradient>
        <linearGradient id="mist" x2="0" y2="1">
          <stop stopColor="var(--haze)" stopOpacity="0" />
          <stop offset=".75" stopColor="var(--haze)" stopOpacity=".21" />
          <stop offset="1" stopColor="#fff" stopOpacity=".3" />
        </linearGradient>
        <radialGradient id="gold" cx=".31" cy=".25" r=".84">
          <stop stopColor="#fff7bc" />
          <stop offset=".38" stopColor="#ffe08b" />
          <stop offset=".75" stopColor="#ecb347" />
          <stop offset="1" stopColor="#da9436" />
        </radialGradient>
        <pattern id="windows" width="6" height="8" patternUnits="userSpaceOnUse">
          <path stroke="#d6efff" strokeWidth="1.6" d="M2 0v4" />
        </pattern>
        <pattern id="mesh" width="9" height="12" patternUnits="userSpaceOnUse">
          <path d="M0 0L9 12M0 12L9 0" stroke="#fff" strokeWidth=".8" fill="none" />
        </pattern>
        <pattern id="bank" width="93" height="38" patternUnits="userSpaceOnUse">
          <path
            d="M0 38V14q2-10 10-6q6-13 15 2q7-7 14 1q5-12 14-9q9 1 8 10q8-9 16-5q8-9 16 7v24z"
            fill="#4489bd"
          />
        </pattern>
        <g id="tower">
          <path d="M-18 0V-121H12L18-113V0" fill="#86b8dc" />
          <path d="M-18 0V-121H9V0" fill="url(#windows)" />
          <path d="M9 0V-121L18-113V0" fill="#4b93ca" />
        </g>
        <g id="bayterek">
          <path
            d="M-29 0Q0-128-43-236Q0-196 43-236Q0-128 29 0"
            fill="#ecf8ff"
            stroke="#589aca"
            strokeWidth="3"
          />
          <path d="M-9 0L-6-205H6L9 0" fill="url(#glass)" />
          <circle cy="-238" r="38" fill="url(#gold)" />
          <circle cy="-238" r="38" fill="url(#mesh)" opacity=".55" />
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`} fill="none">
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <path
                  key={i}
                  d={`M${27 - i * 4} 0 Q${-7 - i * 2} -152 ${45 - i * 6} -245`}
                  stroke="#5797c3"
                  strokeWidth="1.5"
                />
              ))}
              <path
                d="M-36 0Q9-158 42-242M-26 0Q7-141 32-222M-10 0Q0-160 46-232M-25-181L34-217M-29-199L43-234M-22-161L32-196M-20-145L27-177M-16-126L23-157M-16-105L20-134M-15-85L17-111M-17-64L16-90M-20-44L16-70M-23-24L18-49"
                stroke="#659fc6"
                strokeWidth="1.5"
              />
              <path d="M32 0Q-4-141 45-245" stroke="#f5fcff" strokeWidth="3" />
            </g>
          ))}
          <path d="M-51 0Q-47-16-22-17H22Q47-16 51 0" fill="url(#glass)" />
        </g>
        <g id="city">
          {Array.from({ length: 36 }, (_, i) => (
            <use
              href="#tower"
              key={i}
              transform={`translate(${i * 42} 493) scale(${0.78 + (i % 3) * 0.4} ${0.21 + ((i * 13) % 9) * 0.085})`}
              opacity=".32"
            />
          ))}
          <g transform="translate(540 488)" opacity=".84">
            <path
              d="M-113 0Q-35-18 5-113L14-156L11-109Q20-37 101 0"
              fill="#a3d0ec"
              stroke="#6badd5"
              strokeWidth="2"
            />
            {Array.from({ length: 12 }, (_, i) => (
              <path
                key={i}
                d={`M${-103 + i * 18} 0 Q${-14 + i * 3} -46 8-113`}
                stroke="#eaf8ff"
                fill="none"
                strokeWidth="1.6"
              />
            ))}
            <path d="M-110-6H98L118 0H-122Z" fill="#629ecb" />
          </g>
          <g transform="translate(848 488)">
            {[
              [-38, 114],
              [0, 165],
              [40, 132],
            ].map(([x, h]) => (
              <g transform={`translate(${x} 0)`} key={x}>
                <path
                  d={`M-15 0Q-24 -90 -10 -${h - 9}L17 -${h}Q9 -60 17 0`}
                  fill="url(#glass)"
                  stroke="#70abcf"
                  strokeWidth="2"
                />
                <path d={`M-11 0L-10 -${h - 9}L17 -${h}L17 0`} fill="url(#windows)" />
              </g>
            ))}
          </g>
          {[310, 367, 405, 631, 657, 927, 996, 1250, 1315, 1362, 1412].map((x, i) => (
            <use
              key={x}
              href="#tower"
              transform={`translate(${x} 497) scale(${0.65 + 0.16 * (i % 4)} ${0.44 + 0.19 * (i % 5)})`}
              opacity=".85"
            />
          ))}
          <use href="#bayterek" transform="translate(735 490) scale(1.04)" />
          <path d="M0 482H1440V511H0Z" fill="url(#bank)" />
          <path d="M0 497H1440V509H0" fill="#377eb7" />
          <path d="M0 500H1440" stroke="#dff6ff" strokeWidth="3" />
          <path
            d="M155 508Q275 423 399 508M183 508Q298 440 420 508"
            stroke="#568eb9"
            fill="none"
            strokeWidth="5"
          />
          <path d="M0 487H550V494H0" fill="#5c9ccd" />
        </g>
      </defs>
      <path fill="url(#sky)" d="M0 0h1440v600H0z" />
      <g fill="#fff" opacity=".52">
        <path d="M312 169Q372 165 446 132Q491 115 558 129Q652 139 703 130Q608 152 512 151Z" />
        <path d="M826 93Q867 85 903 69Q939 52 1002 64T1170 60Q1057 83 984 80Z" />
        <path d="M671 286Q761 256 822 263T1021 244Q966 276 845 274Z" />
        <path d="M1110 184Q1287 162 1382 123L1440 112V152Z" />
      </g>
      <g fill="none" stroke="#4288bc" strokeLinecap="round" strokeWidth="2" opacity=".8">
        {[
          [659, 128, 1],
          [691, 104, 0.78],
          [716, 121, 0.58],
          [813, 148, 0.76],
          [839, 136, 0.5],
        ].map(([x, y, s]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) scale(${s})`}
            d="M-9-3Q-2-3 0 2Q3-4 10-5"
          />
        ))}
      </g>
      <path d="M0 260H1440V502H0Z" fill="url(#mist)" />
      <use href="#city" />
      <path d="M0 509H1440V600H0Z" fill="url(#water)" />
      <use href="#city" transform="translate(0 666.8) scale(1 -.31)" opacity=".28" />
      <g stroke="#f5fbff" strokeLinecap="round" opacity=".69">
        {Array.from({ length: 42 }, (_, i) => (
          <path
            key={i}
            d={`M${(i * 179) % 1420} ${512 + ((i * 47) % 84)}h${23 + (i % 5) * 32}`}
            strokeWidth={1 + (i % 3) * 0.5}
          />
        ))}
      </g>
    </svg>
  )
}
