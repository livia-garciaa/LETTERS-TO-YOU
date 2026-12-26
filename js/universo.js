(() => {
    // O cenário é puramente decorativo e não interfere nos cliques ou na carta.
    const asset = 'assets/backgrounds/illustrated/';
    let seed = 61825;
    const rand = () => {seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296;};
    function sky(interno) {
        const s = document.createElement('div');
        s.id = 'sky';
        s.className = 'illustrated-sky' + (interno ? ' interno' : '');
        s.setAttribute('aria-hidden','true');
        let html = '<div class="illustrated-clouds"></div><div class="illustrated-stars">';
        for (let i = 0; i < 48; i++) {
            const large = i < 9;
            const size = large ? 8 + rand()*9 : 1 + rand()*2;
            html += '<span class="painted-star ' + (large?'':'dot') + '" style="--x:'+(2+rand()*96)+'%;--y:'+(2+rand()*73)+'%;--size:'+size+'px;--opacity:'+(.28+rand()*.55)+';--period:'+(3+rand()*5)+'s;--delay:'+(-rand()*8)+'s">'+(large?'✦':'')+'</span>';
        }
        html += '</div><div class="fantasy-planet"><span class="orbit back"></span><img class="planet-core" src="'+asset+'planet.webp" alt=""><span class="orbit front"></span></div>';
        html += '<img class="painted-island island-village" src="'+asset+'village.webp" alt=""><img class="painted-island island-tower" src="'+asset+'tower.webp" alt="">';
        for (const route of ['a','b','c','d']) html += '<div class="painted-mail mail-route-'+route+'"><i class="left-wing"></i><i class="right-wing"></i><i class="mail-body"></i></div>';
        html += '<span class="shooting-star"></span>';
        s.innerHTML = html;
        return s;
    }
    document.body.prepend(sky(true));
})();
