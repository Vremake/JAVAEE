// All shapes are original ink and paper cuts. They are reused at poster and stamp size.
const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')

export function lantern(x, y, scale, tilt = 0) {
  return `<g transform="translate(${x} ${y}) scale(${scale}) rotate(${tilt})">
    <path d="M0-32V-400M0 28v27" stroke="#bc6234" stroke-width="2"/>
    <path d="M-3 49L-9 86l5-7 2 10L0 62l2 23 3-8 4 8-5-36" fill="#cf2833"/>
    <circle r="4" cy="46" fill="#ffcb63"/>
    <ellipse rx="41" ry="32" fill="#b4171c" stroke="#ffdb8f" stroke-width="2"/>
    <ellipse rx="34" ry="31" fill="#f03f2a"/>
    <ellipse rx="25" ry="31" fill="#ff6840"/>
    <ellipse rx="12" ry="30" fill="#ffa74f"/>
    <g fill="none" stroke="#ffd682" stroke-width="1.3">
      <ellipse rx="12" ry="30"/><ellipse rx="27" ry="31"/>
      <path d="M-36-14Q0-5 36-14M-36 14Q0 5 36 14"/>
    </g>
    <path d="M-19-36H19V-28H-19ZM-18 27H18V35H-18Z" fill="#ffcc63" stroke="#aa4529" stroke-width="1.5"/>
    <path d="M0-22 21 0 0 22-21 0Z" fill="#c82028" stroke="#ffe39d" stroke-width="2"/>
    <path d="M0 11Q-16 0-10-6Q-4-10 0-4Q6-11 10-6Q16 0 0 11" fill="#ffdd7b"/>
  </g>`
}

function flower(x, y, scale, color = '#fff7e3') {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    ${repeat(5, i => `<path transform="rotate(${i*72})" d="M0 2Q-13-6-6-15L0-13 4-16Q14-12 0 2" fill="${color}" stroke="#d56963" stroke-width=".6"/>`)}
    <circle r="3.5" fill="#ed9b45"/>
    ${repeat(6,i=>`<path transform="rotate(${i*60})" d="M0 0V-7h1" stroke="#be6541" stroke-width=".9"/>`)}
  </g>`
}

const blossomBranch = `<path d="M218 0Q182 57 136 59L103 84 119 64 67 70 29 87 65 65 116 55 147 37 129 58 161 44 192 9Z" fill="#723f40"/>
  ${flower(170,33,1.4,'#ffb7b0')}${flower(152,56,.68)}${flower(125,53,1.1,'#ed7882')}
  ${flower(103,64,.95,'#ffb7b0')}${flower(68,68,.7)}${flower(51,77,.45,'#ed7882')}`

export function vignette(theme) {
  const spring = theme === 'spring'
  const night = theme === 'moon' || theme === 'stars'
  return `<svg class="vignette" viewBox="0 0 200 195" fill="none" aria-hidden="true">
    ${night ? `<circle cx="120" cy="52" r="38" fill="#fff1b5"/>` : ''}
    ${blossomBranch}
    ${spring ? lantern(100,102,.72,-5) + lantern(162,78,1,6) :
      `<g fill="#ce3b58" stroke="#fff8e1" stroke-width="2">
        <path d="M151 134C79 88 129 63 149 92 167 48 214 86 151 134Z"/>
        <path d="M108 132C66 101 93 88 109 105 119 83 145 104 108 132Z" fill="#f5898f"/>
        <path d="M108 132Q103 151 131 155T154 184M151 134Q121 141 133 168" stroke="#9d5c47" stroke-width="1.3" fill="none"/>
      </g>`}
    <path fill="#fff5bc" d="m62 114 3 10 9 2-9 3-3 10-3-10-9-3 9-2zm36 43 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
  </svg>`
}

const rosette = `<g fill="none" stroke="#ffdc93" stroke-width="1.6">
  ${repeat(16,i => `<g transform="rotate(${22.5*i})">
    <path d="M-12-98Q-29-126 0-136Q29-126 12-98L0-108Z" fill="#cd2b28"/>
    <path d="M0-113Q-11-119 0-128Q11-119 0-113" fill="#ffbe4c"/>
    <path d="M0-140V-153M-5-146H5"/>
  </g>`)}
  <circle r="110"/><circle r="103" stroke-width="5" stroke-dasharray="12 4"/>
  <circle r="95" fill="#b31a27"/>
  <path d="M0-112 112 0 0 112-112 0Z" fill="#df332b" stroke-width="4"/>
  <path d="M0-105 105 0 0 105-105 0Z"/>
  <text y="41" font-size="120" stroke="none" fill="#ffe397" font-family="Ink,serif" text-anchor="middle">福</text>
  ${flower(0,-82,.75)}${flower(0,83,.7)}
</g>`
const valentine = `<g stroke-linejoin="round">
  ${repeat(2,i=>`<g transform="scale(${i ? -1 : 1} 1)" stroke="#ecad89" stroke-width="2.5" fill="#fff5e0">
    <path d="M82-31Q128-25 179-74 184-35 148-18L171-26Q162 8 128 8L152 7Q135 34 89 22Z"/>
    <path d="M92 3Q129-3 153-19M98 15Q134 14 143 6" fill="none"/>
  </g>`)}
  <g transform="rotate(-8)" stroke="#a84a51" stroke-width="2">
    <path d="M-106-26 0-110 106-26V104H-106Z" fill="#bc495c"/>
    <rect x="-88" y="-70" width="176" height="145" rx="6" fill="#fff6de" stroke="#e3ab87"/>
    <path d="M-106-26 0 36 106-26V104H-106Z" fill="#ffd7bd"/>
    <path d="M-106 104 0 21 106 104Z" fill="#ffe8ce"/>
    <path d="M-99 97H99" stroke="#da9571" stroke-dasharray="4 6" fill="none"/>
    <circle cy="34" r="22" fill="#bc2c47" stroke="#f1a454" stroke-width="4"/>
    <path d="M0 46C-30 24-5 18 0 28 10 15 27 29 0 46" fill="#ffe3aa"/>
    <path d="M0-1C-120-70-49-131 0-83 47-145 122-69 0-1" fill="#df405f" stroke="#fff9db" stroke-width="5"/>
    <path d="M0-1Q17-32 0-83C47-145 122-69 0-1" fill="#fa7f85" stroke="none"/>
    <path d="M-49-60q-1-18 21-20" stroke="white" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>
  ${flower(-96,72,1.8,'#ffadb0')}${flower(-67,94,1)}${flower(93,-44,1.3,'#ffc6bb')}
</g>`

const pair = `<g fill="none" stroke="#ffdf9b" stroke-width="3">
  <circle cy="-8" r="122"/><circle cy="-8" r="132" stroke-dasharray="2 8"/>
  <path d="M0-50C-88-100-28-144 0-107 31-144 88-99 0-50" fill="#ff7894"/>
  ${repeat(2, i=>`<g transform="scale(${i ? -1 : 1} 1)" stroke-linejoin="round">
    <path d="M7-9 34-46 72-45 87-18 130 23 173 21 109 74 58 64 27 38 33-3Z" fill="#fff0da"/>
    <path d="M27 38 41-7 7-9 34-46 49-6 58 64Z" fill="#ffceb6"/>
    <path d="M37 20 146-75 114 29 57 62Z" fill="${i ? '#dd5e80' : '#dd7938'}"/>
    <path d="M37 20 146-75 76 33Z" fill="${i ? '#ffb2b9' : '#ffc493'}"/>
    <path d="M7-9 25-26 32-10Z" fill="#ef924b"/>
    <circle cx="44" cy="-26" r="4" fill="#712e2b" stroke="none"/>
  </g>`)}
  ${repeat(9, i=>flower((i-4)*25,116-(i-4)**2*2.8, i%2 ? 1.5 : 1,i%3 ? '#f9989b' : '#fff0cc'))}
</g>`

const moon = `<circle r="132" fill="#ffcf77" stroke="#fff0bc" stroke-width="6"/>
  <circle cx="-12" cy="-8" r="117" fill="#ffe7a3"/>
  <path d="M-160 80Q-177 57-144 55H-105C-140 0-85-18-61 16Q-40-3-1 26H81Q122 44 84 62H156Q182 73 149 86H35Q86 110 20 109H-97Q-122 97-76 80Z" fill="#d08f82" stroke="#faefbd" stroke-width="3"/>
  <path d="M-42 57Q-78 3-35-14C-83-96-28-120-17-21-12-124 40-106 4-13Q39-5 18 29C74 61 6 98-42 57" fill="#fff9ed" stroke="#be7256" stroke-width="3"/>
  <circle cx="9" cy="5" r="4" fill="#672e34"/><ellipse cx="-5" cy="15" rx="9" ry="5" fill="#ffb0a1"/>
  ${flower(79,64,1.9)}${flower(109,77,1)}${flower(-102,-54,1.8,'#ffbeb0')}`

const boat = `<circle r="116" fill="#fff1b0" stroke="#ffcc74" stroke-width="5"/>
  <path d="M-170 28Q-42 0 0 35L160 18 64 105H-49Z" fill="#47a8a7"/>
  <path d="M-112 41 0 56 116 21 35 98H-36Z" fill="#ffd091" stroke="#9f513b" stroke-width="3"/>
  <path d="M-28 50 27-120 42 44Z" fill="#ffd765" stroke="#9f513b" stroke-width="3"/>
  <path d="M-19 25 18-88-96 6Z" fill="#fff8ec" stroke="#be8247" stroke-width="3"/>
  <path d="M21-105-52-82-31-103-66-113 27-119Z" fill="#df544b"/>
  ${repeat(4,i=>`<path d="M-152 ${68+i*18}q33-19 76 0t76 0 76 0 76 0" stroke="#e3fff4" stroke-width="${6-i}" fill="none"/>`)}`

const snow = `<g stroke="#e9fcff" stroke-width="7" stroke-linecap="round" fill="none">
  ${repeat(6,i=>`<path transform="rotate(${i*60})" d="M0-142V0M-26-122 0-97 26-122M-43-101 0-69 43-101M0-66 40-24 0 0-40-24Z"/>`)}
  ${flower(0,0,2.5)}
</g>`

const firstTicket = `<g transform="rotate(-12)" stroke-linejoin="round">
  <path d="M-147-76H147V-23a23 23 0 0 0 0 46V76H-147V23a23 23 0 0 0 0-46Z" fill="#ffebc2" stroke="#e7a64f" stroke-width="6"/>
  <path d="M-109-58H73V58H-109Z" fill="#ffcead" stroke="#c6795a" stroke-width="3"/>
  <path d="M92-72V72" stroke="#a96b4a" stroke-width="3" stroke-dasharray="7 6"/>
  <path d="M-92 1H55" stroke="#aa624f" stroke-width="4" stroke-dasharray="7 5"/>
  <g stroke="#a1474b" stroke-width="2" fill="#fff7da">
    <circle cx="-88" r="8"/><circle cx="49" r="8"/>
    <path d="M-19 33C-99-17-42-56-19-24 1-58 62-17-19 33Z" fill="#df4760"/>
  </g>
  ${flower(113,-51,.8)}${flower(113,50,.8)}
  ${flower(-127,57,1.7,'#ffc1c0')}${flower(-95,75,.85)}
</g>
<g transform="translate(55 -46) rotate(-6)" stroke="#a75546" stroke-width="2">
  <path fill="#fffcee" d="M-81-27 83-72 28 36-4 7-42 23-41-1Z"/>
  <path fill="#ef9a96" d="M-42 23-41-1 83-72-4 7Z"/>
</g>`

function cake(rose) {
  const icing = rose ? '#ff9faf' : '#86c9df'
  return `<g stroke="#813d47" stroke-width="3" stroke-linejoin="round">
    <ellipse cx="0" cy="91" rx="142" ry="29" fill="#ffecc0" stroke="#e1aa50" stroke-width="7"/>
    <path d="M-111-7V83Q0 128 111 83V-7Z" fill="${icing}"/>
    <path d="M-111 46Q0 90 111 46V63Q0 107-111 63Z" fill="#fff1ce"/>
    <path d="M-111-12V18q10 24 25 8t24 6q16 23 33 5T0 41Q12 70 30 40T62 34Q76 10 88 25T111 15V-12" fill="#fffbdf"/>
    <ellipse rx="111" ry="27" cy="-12" fill="#fff4d9"/>
    ${repeat(3,i=>`<g transform="translate(${(i-1)*52} ${i===1 ? -20 : 0})">
      <rect x="-7" y="-70" width="14" height="57" rx="4" fill="${icing}"/>
      <path stroke="#fff7dc" stroke-width="5" d="M-5-53 5-60M-5-35 5-42"/>
      <path d="M0-72Q-22-80 2-107Q21-83 0-72" fill="#ffc342" stroke="#fff5b8" stroke-width="4"/></g>`)}
    ${repeat(5,i=>`<g transform="translate(${(i-2)*42} ${5-(i-2)**2*3})">
      ${rose ? '<path d="M0 12C-36-9-7-28 0-14 9-28 35-9 0 12Z" fill="#de3951"/>' :
        '<path d="M0-21 5-10 17-9 8 0 10 11 0 6-10 11-8 0-17-9-5-10Z" fill="#ffbd46"/>'}
      </g>`)}
  </g>`
}

export function centerpiece(theme) {
  const design = {met:firstTicket,anniversary:pair, spring:rosette, moon, river:boat, snow,
    her:cake(true), me:cake(false),
    leaves: flower(0,0,8,'#ffccd1') + flower(0,0,5), stars:pair}
  return `<svg class="token" viewBox="-190 -164 380 328">${design[theme] || valentine}</svg>`
}
