document.addEventListener('DOMContentLoaded', async () => {
    const nav = document.getElementById('app-menus');
    if (nav && window.appMenus) {
        const menus = await window.appMenus.getMenu();
        let activeIndex = null;

        const dropdown = document.createElement('div');
        dropdown.id = 'menu-dropdown';
        dropdown.hidden = true;
        document.getElementById('window')?.appendChild(dropdown);

        function closeMenu() {
            activeIndex = null;
            dropdown.hidden = true;
            dropdown.innerHTML = '';
        }

        function openMenu(index, rect) {
            const menu = menus[index];
            if (!menu) return;

            activeIndex = index;
            dropdown.innerHTML = '';

            menu.items.forEach((item) => {
                if (item.type === 'separator') {
                    const sep = document.createElement('div');
                    sep.className = 'menu-separator';
                    dropdown.appendChild(sep);
                    return;
                }

                const eldiv = document.createElement('div');
                eldiv.className = 'menu-item-div'
                const el = document.createElement('button');
                el.type = 'button';
                el.className = 'menu-item';
                el.textContent = item.label;
                eldiv.addEventListener('click', () => {
                    closeMenu();
                    window.appMenus.trigger(menu.menuIndex, item.itemIndex);
                });
                eldiv.appendChild(el);
                dropdown.appendChild(eldiv);
            });

            dropdown.style.left = `${Math.round(rect.left + 5)}px`;
            dropdown.style.top = `${Math.round(rect.bottom)}px`;
            dropdown.hidden = false;
        }

        menus.forEach((menu, index) => {
            const div = document.createElement('div');
            div.className = 'menubar-btn-div';
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'menubar-btn';
            btn.textContent = menu.label;
            div.addEventListener('click', () => {
                if (activeIndex === index) {
                    closeMenu();
                } else {
                    openMenu(index, div.getBoundingClientRect());
                }
            });
            div.appendChild(btn);
            nav.appendChild(div);
        });

        document.addEventListener('mousedown', (e) => {
            if (activeIndex !== null && !nav.contains(e.target) && !dropdown.contains(e.target)) {
                closeMenu();
            }
        });
    }

    const winCtrl = document.getElementById('win-ctrl');
    if (winCtrl && window.windowControls) {
        document.getElementById('win-ctrl-btn-minimize')?.addEventListener('click', () => window.windowControls.minimize());
        document.getElementById('win-ctrl-btn-close')?.addEventListener('click', () => window.windowControls.close());
    }
});
