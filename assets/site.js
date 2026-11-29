function updateYear() {
    document.querySelectorAll('#year').forEach(el => {
        el.textContent = new Date().getFullYear();
    });
}

function setLang(lang, save = true) {
    document.documentElement.lang = lang;

    const btnEn = document.getElementById('btn-en');
    const btnEs = document.getElementById('btn-es');
    btnEn.classList.toggle('active', lang === 'en');
    btnEs.classList.toggle('active', lang === 'es');
    btnEn.setAttribute('aria-pressed', String(lang === 'en'));
    btnEs.setAttribute('aria-pressed', String(lang === 'es'));

    document.querySelectorAll('[data-en]').forEach(el => {
        el.innerHTML = el.getAttribute(lang === 'en' ? 'data-en' : 'data-es');
    });

    // Bloques completos (párrafos largos, tablas, ejemplos de código).
    document.querySelectorAll('.i18n-en, .i18n-es').forEach(el => {
        el.hidden = lang === 'en'
            ? el.classList.contains('i18n-es')
            : el.classList.contains('i18n-en');
    });

    updateYear();
    if (save) localStorage.setItem('amdev-lang', lang);
}

setLang(localStorage.getItem('amdev-lang') || 'es', false);

const menuBtn = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('#nav-menu ul');

if (menuBtn && navMenu) {
    function closeMenu() {
        navMenu.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
    }

    menuBtn.addEventListener('click', () => {
        const open = navMenu.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
    });

    document.addEventListener('click', event => {
        if (event.target.closest('#nav-menu a')) closeMenu();
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenu();
    });
}
