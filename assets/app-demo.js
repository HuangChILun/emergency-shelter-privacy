(() => {
    const demo = document.querySelector('#app-demo');
    const tabs = demo.querySelector('.demo-tabs');
    const detail = demo.querySelector('.demo-detail');
    const tools = demo.querySelector('.demo-toggle');
    let activeTab = 'home';
    let opener;

    function showPage(name, isDetail, returnFocus) {
        const page = demo.querySelector('[data-screen="' + name + '"]');
        for (const screen of demo.querySelectorAll('[data-screen]')) {
            screen.hidden = screen !== page;
        }
        detail.hidden = !isDetail;
        tabs.hidden = isDetail;
        if (isDetail) {
            detail.querySelector('.demo-title strong').textContent = page.getAttribute('aria-label');
        } else {
            activeTab = name;
            tabs.querySelector('[aria-current]').removeAttribute('aria-current');
            tabs.querySelector('[data-tab="' + name + '"]').setAttribute('aria-current', 'page');
        }
        if (!returnFocus) page.scrollTop = 0;
        const focus = returnFocus || (isDetail ? detail.querySelector('[data-back]') : page);
        focus.focus({ preventScroll: true });
    }

    function back() {
        showPage(activeTab, false, opener);
        opener = null;
    }

    // All checklist choices live only in the demo and reset on reload.
    function updateBag() {
        const bag = demo.querySelector('.demo-bag');
        const filter = bag.querySelector('[data-filter][aria-pressed="true"]').dataset.filter;
        const items = [...bag.querySelectorAll('input')];
        const count = items.filter(item => item.checked).length;
        demo.style.setProperty('--packed', (100 * count / items.length) + '%');
        bag.querySelector('[data-bag-count]').textContent = count + ' / ' + items.length + ' 項已裝入';
        for (const counter of demo.querySelectorAll('[data-packed]')) {
            counter.textContent = count + '/' + items.length + ' 已裝入';
        }
        for (const item of items) {
            item.closest('label').hidden = filter !== 'all' && item.checked !== (filter === 'packed');
        }
        for (const group of bag.querySelectorAll('fieldset')) {
            group.querySelector('legend span').textContent = group.querySelectorAll(':checked').length + '/' + group.querySelectorAll('input').length;
            group.hidden = !group.querySelector('label:not([hidden])');
        }
        const empty = bag.querySelector('.demo-empty');
        empty.hidden = !!bag.querySelector('fieldset:not([hidden])');
        empty.textContent = filter === 'pending' ? '這裡沒有待準備的物品' : '這裡還沒有已裝入的物品';
    }

    demo.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        const { tab, open, place, feed, filter } = button.dataset;
        if (button === tools) {
            const expanded = tools.getAttribute('aria-expanded') === 'true';
            tools.setAttribute('aria-expanded', String(!expanded));
            demo.querySelector('#demo-tools').hidden = expanded;
        } else if (tab) {
            showPage(tab, false, tabs.contains(button) ? button : null);
        } else if (open) {
            opener = button;
            showPage(open, true);
        } else if (button.hasAttribute('data-back')) {
            back();
        } else if (place || feed || filter) {
            for (const choice of button.parentElement.querySelectorAll('button')) {
                choice.setAttribute('aria-pressed', String(choice === button));
            }
            if (place) demo.querySelector('[data-place-name]').textContent = place;
            if (filter) updateBag();
            if (feed) {
                for (const page of demo.querySelectorAll('[data-feed-page]')) {
                    page.hidden = page.dataset.feedPage !== feed;
                }
            }
        }
    });
    demo.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !detail.hidden) back();
    });
    demo.querySelector('.demo-bag').addEventListener('change', updateBag);
    updateBag();
})();
