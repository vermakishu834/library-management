// Opens and closes the add/edit form.
const dialog = document.querySelector('dialog');

if (dialog) {
  document.querySelector('[data-open-form]').addEventListener('click', () => dialog.showModal());
  document.querySelector('[data-close-form]').addEventListener('click', () => dialog.close());

  // The server opened it (editing, or fixing an error), so closing goes back to the plain list.
  if (dialog.dataset.startOpen) {
    dialog.showModal();
    dialog.addEventListener('close', () => location.assign(dialog.dataset.startOpen));
  }
}
