{
  // "Need help now?" opens the crisis lines in a dialog. Without JavaScript the
  // button is a plain link to the same lines in the footer (#help).
  const dialog = document.getElementById('help-dialog');
  const lines = document.getElementById('help-lines');
  if (dialog && lines && typeof dialog.showModal === 'function') {
    const copy = lines.cloneNode(true);
    copy.removeAttribute('id');
    dialog.append(copy);
    for (const link of document.querySelectorAll('[data-help]')) {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        dialog.showModal();
      });
    }
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    // A click on the dimmed backdrop closes it too.
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      const inside =
        event.clientX >= box.left &&
        event.clientX <= box.right &&
        event.clientY >= box.top &&
        event.clientY <= box.bottom;
      if (!inside) dialog.close();
    });
  }

  // Copy buttons (Remind code, email address). Hidden when JavaScript is off.
  const status = document.createElement('p');
  status.className = 'sr-only';
  status.setAttribute('role', 'status');
  document.body.append(status);

  for (const button of document.querySelectorAll('[data-copy]')) {
    const label = button.textContent;
    let timer;
    button.hidden = false;
    button.addEventListener('click', async () => {
      let done;
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        done = 'Copied';
      } catch {
        // Some browsers block the clipboard: select the text so it can be copied by hand.
        const target = document.getElementById(button.dataset.select);
        if (target) window.getSelection().selectAllChildren(target);
        done = 'Selected, copy it now';
      }
      button.textContent = done;
      status.textContent = done;
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = label;
        status.textContent = '';
      }, 2500);
    });
  }
}
