console.log("MR.COFFEE Rewards Page Loaded");

document.addEventListener('DOMContentLoaded', () => {
  const popup = document.getElementById('popup');
  const closePopup = document.getElementById('close-popup');
  const downloadPopupBtns = document.querySelectorAll('.download-popup-btn');

  if(popup && closePopup && downloadPopupBtns.length > 0) {
    downloadPopupBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        popup.classList.add('show');
        document.body.style.overflow = 'hidden';
        popup.setAttribute('aria-hidden', 'false');
      });
    });

    closePopup.addEventListener('click', () => {
      popup.classList.remove('show');
      document.body.style.overflow = '';
      popup.setAttribute('aria-hidden', 'true');
    });

    popup.addEventListener('click', e => {
      if(e.target === popup){
        popup.classList.remove('show');
        document.body.style.overflow = '';
        popup.setAttribute('aria-hidden', 'true');
      }
    });
  }
});
