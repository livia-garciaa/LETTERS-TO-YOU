/* Lumi — criatura compacta autoral, sem braços, pernas ou roupa. */
(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const creature = `<div class="lumi-creature" role="img" aria-label="Lumi, pequena criatura mágica das cartas">
  <i class="lumi-aura"></i>
  <div class="lumi-wings">
   <i class="lumi-wing lumi-wing-back left"></i><i class="lumi-wing lumi-wing-back right"></i>
   <i class="lumi-wing lumi-wing-front left"><b></b></i><i class="lumi-wing lumi-wing-front right"><b></b></i>
  </div>
  <i class="lumi-antenna left"><b></b></i><i class="lumi-antenna right"><b></b></i>
  <i class="lumi-ear left"></i><i class="lumi-ear right"></i>
  <div class="lumi-shell">
   <i class="lumi-spot spot-a">✦</i><i class="lumi-spot spot-b">✧</i><i class="lumi-spot spot-c">·</i>
   <div class="lumi-face">
    <i class="lumi-brow left"></i><i class="lumi-brow right"></i>
    <i class="lumi-eye left"><b></b><em></em></i><i class="lumi-eye right"><b></b><em></em></i>
    <i class="lumi-blush left"></i><i class="lumi-blush right"></i>
    <i class="lumi-mouth"></i>
   </div>
   <i class="lumi-heart">♥</i><i class="lumi-belly-glow"></i>
  </div>
  <i class="lumi-tail"></i><i class="lumi-spark s1">✧</i><i class="lumi-spark s2">✦</i>
 </div>`;
    document.querySelectorAll('[data-lumi-3d]').forEach(mount => {
        mount.innerHTML = creature;
        mount.classList.add('lumi-mounted');
        const p = mount.querySelector('.lumi-creature');
        const host = mount.closest('.lumi-wrap,.lumi-helper-character');
        if (host) {
            host.addEventListener('pointerenter', () => p.classList.add('mood-curious'));
            host.addEventListener('pointerleave', () => p.classList.remove('mood-curious'));
            host.addEventListener('click', () => {
                p.classList.remove('mood-happy');
                void p.offsetWidth;
                p.classList.add('mood-happy');
                setTimeout(() => p.classList.remove('mood-happy'), 1600);
            });
            new MutationObserver(() => {
                p.classList.toggle('mood-happy', host.classList.contains('happy') || host.classList.contains('dance-mood') || host.classList.contains('sparkle'));
                p.classList.toggle('mood-curious', host.classList.contains('curious-mood'));
                p.classList.toggle('mood-sleepy', host.classList.contains('sleepy-mood'));
                p.classList.toggle('mood-walk', host.classList.contains('walking'));
                p.classList.toggle('mood-excited', host.classList.contains('bounce-mood') || host.classList.contains('sparkle-mood'));
            }).observe(host, { attributes: true, attributeFilter: ['class'] });
        }
        if (reduced)
            p.classList.add('motion-reduced');
    });
    const helper = document.getElementById('lumiHelper');
    document.addEventListener('click', e => {
        const b = e.target.closest('[data-view],[data-go],[data-step],[data-next],[data-prev]');
        if (!b)
            return;
        if (helper) {
            helper.classList.add('walking');
            setTimeout(() => helper.classList.remove('walking'), 1100);
        }
    });
})();
