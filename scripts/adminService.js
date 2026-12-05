/**
 * Admin > Manage services.
 * Talks to the existing routes:
 *   POST /create  (FormData: name, description, price, image .png)
 *   POST /update  (JSON: { modalId, updatedService: { name, description, price } })
 *   POST /delete  (JSON: { cardName })
 * Uses SweetAlert2 (loaded in header.ejs) for confirmations and toasts.
 */
const grid = document.getElementById('service-grid');
const countEl = document.getElementById('service-count');
const dialog = document.getElementById('service-dialog');
const form = document.getElementById('service-form');
const nameInput = document.getElementById('svc-name');
const descInput = document.getElementById('svc-description');
const priceInput = document.getElementById('svc-price');
const imageInput = document.getElementById('svc-image');
const imageField = document.getElementById('svc-image-field');
const fileName = document.getElementById('svc-file-name');
const errorEl = document.getElementById('svc-error');

let editing = null; // the service being edited, or null when creating

const toast = (icon, title) => Swal.fire({
    toast: true, position: 'top-end', icon, title,
    showConfirmButton: false, timer: 1800, timerProgressBar: true
});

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

function formatPrice(value) {
    const n = Number(value);
    return isNaN(n) ? value : '$' + n.toFixed(2);
}

/* ---------- Cards ---------- */
function renderCards() {
    grid.innerHTML = '';
    countEl.textContent = services.length;

    if (services.length === 0) {
        const empty = el('article', 'card-style station-card station-detail-card owner-status svc-empty');
        const badge = el('span', 'owner-status-icon');
        badge.appendChild(icon('category'));
        empty.append(badge, el('h2', 'owner-status-title', 'No services yet'),
            el('p', 'owner-status-text supporting-text', 'Add your first service to show it on the Home page.'));
        grid.appendChild(empty);
        return;
    }

    services.forEach((service, i) => {
        const card = el('article', 'card-style station-card svc-card');
        card.style.animationDelay = (i * 50) + 'ms';

        const pic = el('div', 'svc-pic');
        if (service.background) pic.style.backgroundImage = `url("${encodeURI(service.background)}")`;
        else pic.appendChild(icon('smart_toy'));
        pic.appendChild(el('span', 'svc-price', formatPrice(service.price)));
        card.appendChild(pic);

        const body = el('div', 'svc-body');
        body.appendChild(el('h2', 'svc-name', service.name));
        body.appendChild(el('p', 'svc-desc', service.description));

        const actions = el('div', 'svc-actions');
        const edit = el('button', 'station-card-action');
        edit.type = 'button';
        edit.append(icon('edit'), document.createTextNode('Edit'));
        edit.addEventListener('click', () => openDialog(service));

        const del = el('button', 'station-card-action svc-delete');
        del.type = 'button';
        del.append(icon('delete'), document.createTextNode('Delete'));
        del.addEventListener('click', () => confirmDelete(service));

        actions.append(edit, del);
        body.appendChild(actions);
        card.appendChild(body);
        grid.appendChild(card);
    });
}

/* ---------- Add / edit dialog ---------- */
function openDialog(service) {
    editing = service || null;
    form.reset();
    errorEl.hidden = true;
    fileName.textContent = 'Choose a PNG image';

    document.getElementById('svc-dialog-label').textContent = editing ? 'Edit service' : 'New service';
    document.getElementById('svc-dialog-title').textContent = editing ? editing.name : 'Add service';
    document.getElementById('svc-save-label').textContent = editing ? 'Save changes' : 'Create';
    imageField.hidden = !!editing; // the update route doesn't change pictures

    if (editing) {
        nameInput.value = editing.name;
        descInput.value = editing.description;
        priceInput.value = editing.price;
    }
    dialog.showModal();
    nameInput.focus();
}

function closeDialog() {
    dialog.close();
}

function showError(message) {
    errorEl.textContent = message;
    errorEl.hidden = false;
}

imageInput.addEventListener('change', () => {
    fileName.textContent = imageInput.files[0] ? imageInput.files[0].name : 'Choose a PNG image';
});

document.getElementById('open-create').addEventListener('click', () => openDialog(null));
document.getElementById('svc-close').addEventListener('click', closeDialog);
document.getElementById('svc-cancel').addEventListener('click', closeDialog);
// Click on the dark backdrop closes the dialog
dialog.addEventListener('click', (e) => { if (e.target === dialog) closeDialog(); });

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = nameInput.value.trim();
    const description = descInput.value.trim();
    const price = priceInput.value.trim();

    if (!name || !description || !price) return showError('Please fill in all fields.');
    if (isNaN(parseFloat(price)) || parseFloat(price) < 0) return showError('Price must be a number.');

    if (editing) {
        await saveEdit(name, description, price);
    } else {
        const image = imageInput.files[0];
        if (!image) return showError('Please choose a picture.');
        if (image.type !== 'image/png') return showError('Only .png pictures are accepted.');
        await create(name, description, price, image);
    }
});

async function create(name, description, price, image) {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('description', description);
    formData.append('price', price);
    formData.append('image', image);
    try {
        const res = await fetch('/create', { method: 'POST', body: formData });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return showError(data.message || 'Could not create the service.');
        closeDialog();
        toast('success', 'Service created');
        setTimeout(() => location.reload(), 900); // reload to get the new id and picture
    } catch (err) {
        showError('Network error, please try again.');
    }
}

async function saveEdit(name, description, price) {
    const updatedService = { name, description, price };
    try {
        const res = await fetch('/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ modalId: editing._id, updatedService }),
        });
        if (!res.ok) return showError('Could not save the changes.');
        Object.assign(editing, updatedService);
        closeDialog();
        renderCards();
        toast('success', 'Changes saved');
    } catch (err) {
        showError('Network error, please try again.');
    }
}

/* ---------- Delete ---------- */
async function confirmDelete(service) {
    const result = await Swal.fire({
        icon: 'warning',
        title: 'Delete "' + service.name + '"?',
        text: 'Customers will no longer be able to order this service.',
        showCancelButton: true,
        confirmButtonText: 'Delete',
        confirmButtonColor: '#c62828',
        cancelButtonColor: '#5c636a',
        reverseButtons: true,
    });
    if (!result.isConfirmed) return;

    try {
        const res = await fetch('/delete', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ cardName: service.name }),
        });
        if (!res.ok) throw new Error();
        services.splice(services.indexOf(service), 1);
        renderCards();
        toast('success', 'Service deleted');
    } catch (err) {
        toast('error', 'Could not delete the service');
    }
}

renderCards();
