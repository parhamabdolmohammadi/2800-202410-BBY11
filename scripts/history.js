/**
 * Order history page: splits orders into Active (ordered less than 1 hour ago) and Past,
 * and builds a card for each one. Markup classes are styled in stations.css.
 */
const content = document.querySelector('.history-content');
const activeTab = document.querySelector('#active-orders');
const pastTab = document.querySelector('#past-orders');
const tabs = [activeTab, pastTab];
const activeCount = document.querySelector('#active-orders-number');
const pastCount = document.querySelector('#past-orders-number');
const emptyState = document.querySelector('#not-available');
const emptyTitle = document.querySelector('#history-empty-title');
const emptyText = document.querySelector('#history-empty-text');

const ACTIVE_FOR_MS = 60 * 60 * 1000; // an order counts as active for 1 hour
const activeOrders = [];
const pastOrders = [];

// Service name -> background image (entries can be null if a service was deleted)
const imageByService = {};
historyUrl.forEach(url => {
    if (url && url.name) imageByService[url.name] = url.background;
});

function sortHistory() {
    const now = Date.now();
    history
        .slice()
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)) // newest first
        .forEach(order => {
            const placedAt = new Date(order.timestamp).getTime();
            (placedAt + ACTIVE_FOR_MS > now ? activeOrders : pastOrders).push(order);
        });
    activeCount.textContent = activeOrders.length;
    pastCount.textContent = pastOrders.length;
}

function selectTab(tab) {
    tabs.forEach(t => {
        const selected = t === tab;
        t.classList.toggle('is-selected', selected);
        t.setAttribute('aria-selected', selected);
    });
    const isActive = tab === activeTab;
    const orders = isActive ? activeOrders : pastOrders;

    if (orders.length === 0) {
        emptyTitle.textContent = isActive ? 'No active orders' : 'No past orders';
        emptyText.textContent = isActive
            ? 'Orders you place show up here while a robot is on its way.'
            : 'Completed orders will be listed here.';
    }
    emptyState.hidden = orders.length !== 0;
    renderCards(orders, isActive);
}

/** Small helper to build an element with a class and optional text */
function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function icon(name) {
    const span = el('span', 'material-symbols-outlined', name);
    span.setAttribute('aria-hidden', 'true');
    return span;
}

function formatMoney(value) {
    const n = Number(value);
    return isNaN(n) ? '$' + value : '$' + n.toFixed(2);
}

function renderCards(orders, isActive) {
    content.innerHTML = '';
    orders.forEach((order, i) => {
        const card = el('article', 'card-style station-card history-card');
        card.style.animationDelay = (i * 60) + 'ms';

        // Left: service picture
        const thumb = el('div', 'history-thumb');
        const src = imageByService[order.service];
        if (src) {
            const img = el('img');
            img.src = src;
            img.alt = '';
            thumb.appendChild(img);
        } else {
            thumb.appendChild(icon('smart_toy'));
        }
        card.appendChild(thumb);

        // Right: name, date, status, total
        const body = el('div', 'history-body');
        const top = el('div', 'history-top');
        top.appendChild(el('h2', 'history-service', order.service));
        top.appendChild(el('span', 'history-total', formatMoney(order.total)));
        body.appendChild(top);

        const meta = el('div', 'history-meta');
        const date = el('span', 'history-date');
        date.appendChild(icon('calendar_today'));
        date.appendChild(document.createTextNode(
            new Date(order.timestamp).toLocaleString('en-US', {
                timeZone: 'America/Vancouver', month: 'short', day: 'numeric', year: 'numeric',
                hour: 'numeric', minute: '2-digit'
            })));
        meta.appendChild(date);

        const status = el('span', 'history-status ' + (isActive ? 'is-active' : 'is-done'));
        status.appendChild(icon(isActive ? 'local_shipping' : 'check_circle'));
        status.appendChild(document.createTextNode(isActive ? 'On its way' : 'Delivered'));
        meta.appendChild(status);
        body.appendChild(meta);

        // Details toggle
        const toggle = el('button', 'history-toggle');
        toggle.type = 'button';
        toggle.setAttribute('aria-expanded', 'false');
        toggle.appendChild(document.createTextNode('Details'));
        toggle.appendChild(icon('expand_more'));

        const details = el('dl', 'history-details');
        details.hidden = true;
        [['Tracking ID', order._id], ['Payment', order.paymentType === 'paypal' ? 'PayPal' : order.paymentType === 'credit' ? 'Credit card' : order.paymentType]]
            .forEach(([label, value]) => {
                const row = el('div', 'history-detail-row');
                row.appendChild(el('dt', '', label));
                row.appendChild(el('dd', '', value || '—'));
                details.appendChild(row);
            });

        toggle.addEventListener('click', () => {
            const open = details.hidden;
            details.hidden = !open;
            toggle.setAttribute('aria-expanded', open);
            card.classList.toggle('is-open', open);
        });

        body.appendChild(toggle);
        body.appendChild(details);
        card.appendChild(body);
        content.appendChild(card);
    });
}

activeTab.addEventListener('click', () => selectTab(activeTab));
pastTab.addEventListener('click', () => selectTab(pastTab));

sortHistory();
// Open the Active tab if there are active orders, otherwise Past
selectTab(activeOrders.length || !pastOrders.length ? activeTab : pastTab);
