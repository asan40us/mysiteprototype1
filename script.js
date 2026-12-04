const items = document.querySelectorAll('.reveal');

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      observer.unobserve(entry.target);
    }
  });
});

items.forEach((item, index) => {
  item.style.transitionDelay = `${index * 0.2}s`;
  observer.observe(item);
});

// плавный уход со страницы
document.querySelectorAll('a[href$=".html"]').forEach((link) => {
  link.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    document.body.classList.add('fade-out');
    setTimeout(() => {
      window.location.href = link.href;
    }, 400);
  });
});

// чтобы страница не оставалась пустой при кнопке «Назад»
window.addEventListener('pageshow', () => {
  document.body.classList.remove('fade-out');
});