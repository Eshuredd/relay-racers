function portrait(who){
 const frog=`<path fill="#83d50f" d="M18 66Q6 51 21 36C16 6 50 1 60 22C76 2 104 15 99 38C119 74 90 96 57 91Q23 91 18 66Z"/>
 <g fill="#fffdf3"><circle cx="40" cy="34" r="17"/><circle cx="81" cy="34" r="17"/></g>
 <g fill="#24141e"><ellipse cx="45" cy="36" rx="5" ry="8"/><ellipse cx="77" cy="36" rx="5" ry="8"/></g>
 <path d="M33 58Q59 71 88 57Q60 107 33 58Z" fill="#5c0c24"/><path d="M47 72Q60 65 73 72Q60 84 47 72Z" fill="#ff537e" stroke="none"/>
 <path d="M55 50l1 -2M65 50l-1 -2"/>`
 const chick=`<path d="M18 61Q17 30 48 23Q32 9 43 8Q49 6 55 15Q56 3 64 7Q69 9 64 20Q103 22 104 63Q104 95 60 93Q17 96 18 61Z" fill="#ffdf25"/>
 <path d="M43 66Q60 109 78 66" fill="#ec4f39"/><path d="M38 61Q61 46 82 61Q60 81 38 61" fill="#ff9425"/>
 <path d="M13 36H107L101 53Q94 68 74 59L60 45L47 59Q28 69 20 54Z" fill="#241521"/><path d="M33 42l-7 9M41 42l-8 12M81 42l-8 10" stroke="white"/>`
 const bunny=`<path d="M34 43Q-2 -1 25 4Q37 5 49 37L65 36Q77 -5 94 6Q104 14 81 43Q104 53 92 79Q86 98 45 95Q11 94 16 65Q18 49 34 43Z" fill="#ff82ad"/>
 <ellipse cx="46" cy="55" rx="10" ry="13" fill="ivory"/><ellipse cx="75" cy="55" rx="10" ry="13" fill="ivory"/>
 <path d="M49 54v5M78 54v5M59 65h5M22 57l8 3M21 69l7 -1"/><path fill="#710922" d="M46 74Q52 66 69 73Q65 101 46 74Z"/>
 <path fill="#ff7e0c" d="M70 76L111 54V94L70 83Z"/><path stroke="white" d="M86 74V83"/>`
 return `<svg class="portrait" viewBox="0 0 120 100" aria-hidden="true"><g stroke="#201522" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${[chick,frog,bunny][who]}</g></svg>`
}

const byId=id=>document.getElementById(id)
const signs=[
 ['left','Left','Q','#59c5ff'],['right','Right','E','#59c5ff'],['straight','Straight','F','#ffe350'],['faster','Faster','W','#9ae94b'],['slow','Slow down','S','#ffae46'],['stop','Stop','Space','#ff6576']
]
function gesture(name){
 const point='<path d="M16 68Q9 49 28 45L54 23Q76 13 69 30L59 41H105Q120 41 114 54Q112 60 101 60H76Q86 71 74 78Q77 91 58 91H35Q14 89 16 68Z"/><path d="M76 60H60Q46 60 51 70Q54 77 63 77H74M60 77Q51 86 60 91M59 41H46" fill="none"/>'
 const flat='<path d="M40 91V68L21 42Q15 29 28 30L40 39V15Q42 7 51 12L52 34L54 8Q61 0 67 9V33L71 13Q78 7 82 15L80 37L86 24Q94 17 98 29L91 52Q89 62 80 70V91Z"/><path d="M40 39Q58 45 58 60M40 75H80" fill="none"/>'
 const palm='<path d="M11 43H29Q39 26 52 27L78 31Q94 35 85 43L105 48Q116 50 111 60L76 59L101 64Q111 76 95 77L57 72Q43 71 30 63H11Z"/><path d="M85 43L58 39M30 43V63"/>'
 const x='<path d="M14 75L73 20Q78 16 85 24L99 39L38 93Z"/><path d="M96 76L40 20Q34 15 28 22L12 39L73 93Z"/><path d="M23 50L49 28M64 28L88 50"/>'
 const go='<path d="M39 80V51Q39 38 51 35V13Q58 1 65 13L68 36Q82 28 86 42Q101 39 99 53L92 75L81 86H43Z"/><path d="M51 35L52 54M68 36V49M86 42L84 54M12 31L25 15L37 30M25 16V67" fill="none"/>'
 return `<svg viewBox="0 0 120 100" aria-hidden="true"><g transform="${name==='left'?'translate(120 0) scale(-1 1)':''}" stroke="currentColor" fill="#fffdf4" stroke-linejoin="round" stroke-linecap="round" stroke-width="6">${({stop:x,straight:flat,slow:palm,faster:go})[name]||point}</g></svg>`
}
byId('relay').innerHTML=['Spotter','Caller','Driver'].map((label,i)=>`<div class="role ${i?'':'active'}">${portrait([1,2,0][i])}<span>${label}</span></div>`).join('<i></i>')
byId('controls').innerHTML=signs.map(([key,name,letter,c])=>`<button class="sign" data-id="${key}" style="--color:${c}" aria-label="${name}" aria-keyshortcuts="${letter}"><kbd>${letter}</kbd>${gesture(key)}<span>${name}</span></button>`).join('')
const roles=[...document.querySelectorAll('.role')]
function light(i){roles.forEach((el,j)=>el.classList.toggle('active',j===i))}

