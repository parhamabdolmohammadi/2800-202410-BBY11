// document.querySelector('.navbar-toggler').addEventListener('click', () => {
// removeExtraFade()

// })
// function removeExtraFade() {
//     let fade = document.getElementsByClassName('offcanvas-backdrop fade show')
//     for(let i = 0; i < fade.length; i++) {
//       while(fade.length > 1) {
//         fade[i].remove()
//       }
//     }
//   }

// Settings dropdown (gear icon in the navbar)
document.addEventListener('DOMContentLoaded', function () {
    const button = document.getElementById('settingsMenuButton');
    const menu = document.getElementById('settingsMenu');
    if (!button || !menu) return;

    function setOpen(open) {
        menu.hidden = !open;
        button.setAttribute('aria-expanded', String(open));
        button.classList.toggle('nav-settings-icon-open', open);
    }

    button.addEventListener('click', function (event) {
        event.stopPropagation();
        setOpen(menu.hidden);
    });

    // Close when clicking outside the menu or pressing Escape
    document.addEventListener('click', function (event) {
        if (!menu.hidden && !menu.contains(event.target)) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !menu.hidden) {
            setOpen(false);
            button.focus();
        }
    });

    // Close after choosing Log Out / Delete Account (their popups take over)
    menu.querySelectorAll('a[href="#"]').forEach(function (item) {
        item.addEventListener('click', function (event) {
            event.preventDefault();
            setOpen(false);
        });
    });
});


// Info badge (non-admin users): red and pulsing until opened once, then normal.
// "Read" is remembered per user in this browser (localStorage).
document.addEventListener('DOMContentLoaded', function () {
    const badge = document.getElementById('adminInfoButton');
    if (!badge) return;

    const storageKey = 'rr-admin-info-read:' + (badge.dataset.user || '');
    if (localStorage.getItem(storageKey) === '1') {
        badge.classList.remove('is-unread');
    }

    badge.addEventListener('click', function () {
        localStorage.setItem(storageKey, '1');
        badge.classList.remove('is-unread');

        const content = document.createElement('div');

        // 1. How to become a business owner
        const steps = document.createElement('ol');
        steps.className = 'rr-popup-steps';
        // Each step: plain text, optionally with a link in the middle
        [
            { before: 'First, sign up on the ', link: { text: 'Business Owner form', href: '/bussinessOwnerForm' }, after: '.' },
            { before: 'Then follow up with me (contact below) with your username and the email you applied with.' },
            { before: 'Once approved, log out and log back in to see the Admin tab in the navbar.' },
        ].forEach(function (step) {
            const li = document.createElement('li');
            const text = document.createElement('span');
            text.appendChild(document.createTextNode(step.before));
            if (step.link) {
                const a = document.createElement('a');
                a.href = step.link.href;
                a.className = 'rr-popup-steps-link';
                a.textContent = step.link.text;
                text.appendChild(a);
                text.appendChild(document.createTextNode(step.after || ''));
            }
            li.appendChild(text);
            steps.appendChild(li);
        });
        content.appendChild(steps);

        const contactTitle = document.createElement('p');
        contactTitle.className = 'rr-popup-contact-title';
        contactTitle.textContent = 'Contact';
        content.appendChild(contactTitle);

        // 2. Contact details as clickable links
        const contact = document.createElement('div');
        contact.className = 'rr-popup-contact';
        content.appendChild(contact);
        [
            { icon: 'mail', label: 'Email', value: 'parham.abdo@gmail.com', href: 'mailto:parham.abdo@gmail.com' },
            { icon: 'sms', label: 'Text', value: '778-682-2060', href: 'sms:+17786822060' },
        ].forEach(function (c) {
            const link = document.createElement('a');
            link.className = 'rr-popup-contact-row';
            link.href = c.href;
            const icon = document.createElement('span');
            icon.className = 'material-symbols-outlined';
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = c.icon;
            const label = document.createElement('span');
            label.className = 'rr-popup-contact-label';
            label.textContent = c.label;
            const value = document.createElement('span');
            value.className = 'rr-popup-contact-value';
            value.textContent = c.value;
            link.append(icon, label, value);
            contact.appendChild(link);
        });

        Popup.alert({
            icon: 'admin_panel_settings',
            title: 'Become a business owner',
            text: 'How to get business owner access:',
            content: content,
            confirmText: 'Got it',
        });
    });
});
