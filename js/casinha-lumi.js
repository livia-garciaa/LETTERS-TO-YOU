(() => {
    const assets = 'assets/backgrounds/rooms/';
    const roomLayer = document.createElement('div');
    roomLayer.id = 'lumi-rooms';
    roomLayer.setAttribute('aria-hidden', 'true');

    // Conserva as pinturas estáticas para quem reduz movimento ou está sem WebGL.
    for (const room of ['home','models','editor','decorate','delivery']) {
        const container=document.createElement('div');
        container.className='room-scene';
        container.dataset.room=room;
        const painting=document.createElement('div');
        painting.className='room-canvas';
        if(room==='delivery'){
            const owl=new Image();
            owl.className='courier-owl';
            owl.src=assets+'owl.webp';owl.alt='';
            painting.append(owl);
        }
        container.append(painting);
        roomLayer.append(container);
    }
    document.body.prepend(roomLayer);
    const steps = [...document.querySelectorAll('.atelier-step')];
    const atelier = document.getElementById('view-atelier');
    const home = document.getElementById('view-home');
    let current = null;
    function updateRoom() {
        const room = atelier?.classList.contains('active')
            ? (steps.find(step=>step.classList.contains('active'))?.id.replace('step-','') || 'models')
            : 'home';
        if (room === current) return;
        current = room;
        roomLayer.dataset.activeRoom = room;
        for (const element of roomLayer.children) element.classList.toggle('is-current', element.dataset.room === room);
    }
    const observer = new MutationObserver(updateRoom);
    [atelier,home,...steps].filter(Boolean).forEach(element=>observer.observe(element,{attributes:true,attributeFilter:['class']}));
    updateRoom();
})();
