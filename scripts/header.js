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
