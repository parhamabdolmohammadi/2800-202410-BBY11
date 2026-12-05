// Log out / delete account popups from the settings menu.
// (Edit profile / password popups are in scripts/account-popups.js)
// Uses Popup (scripts/popup.js, loaded in header.ejs) instead of SweetAlert2.

document.addEventListener('DOMContentLoaded', function () {
  const bind = function (id, handler) {
    const link = document.getElementById(id);
    if (link) link.addEventListener('click', function (event) {
      event.preventDefault();
      handler();
    });
  };

  bind('logout-setting', handleLogout);
  bind('deleteAccountBtn', deleteAccount);
});

function handleLogout() {
  Popup.alert({ icon: 'logout', title: "You've logged out", text: 'See you soon!', timer: 1100 });
  setTimeout(function () { window.location.href = '/logout'; }, 1200);
}

function deleteAccount() {
  Popup.confirm({
    icon: 'delete',
    title: 'Delete your account?',
    text: "This can't be undone. Your orders and bookmarks will be lost.",
    confirmText: 'Yes, delete it',
    cancelText: 'Keep my account',
    danger: true,
  }).then(function (confirmed) {
    if (!confirmed) return;
    Popup.alert({ icon: 'success', title: 'Account deleted', timer: 1200 });
    setTimeout(function () { window.location.href = '/deleteAccount'; }, 1300);
  });
}
