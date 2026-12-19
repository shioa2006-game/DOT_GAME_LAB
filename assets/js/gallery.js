(() => {
 'use strict';
 const list = document.querySelector('#gallery');
 const label = document.querySelector('#work-count strong');
 const status = document.querySelector('#catalog-status');
 const make = (tag, className = '', text = '') => {
   const element = document.createElement(tag);
   if (className) element.className = className;
   element.textContent = text;
   return element;
 };
 function validate(records) {
   if (!Array.isArray(records)) throw new Error('Expected an array');
   const ids = new Set();
   for (const item of records) {
     if (!item || typeof item.id !== 'string' || !/^\d{3,8}$/.test(item.id) || ids.has(Number(item.id)) ||
         typeof item.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date) || !Number.isFinite(Date.parse(item.date)) ||
         !['title', 'englishTitle', 'genre', 'caption', 'imageAlt'].every(key => typeof item[key] === 'string' && item[key].trim())) {
       throw new Error('Invalid game entry');
     }
     ids.add(Number(item.id));
   }
   return records.sort((a, b) => b.date.localeCompare(a.date) || Number(b.id) - Number(a.id));
 }
 function card(item, index) {
   const art = make('div', 'card-art');
   const image = make('img');
   image.width = 1020;
   image.height = 607;
   image.decoding = 'async';
   image.loading = index < 2 ? 'eager' : 'lazy';
   if (index === 0) image.fetchPriority = 'high';
   image.alt = item.imageAlt;
   image.addEventListener('error', () => {
     image.remove();
     art.classList.add('missing-image');
     art.append(make('p', '', 'プレイ画面を表示できません'));
   }, { once: true });
   image.src = './assets/thumbnails/game' + item.id + '.webp';
   art.append(image);
   const info = make('div', 'card-info');
   const meta = make('p', 'card-meta');
   meta.append(make('span', 'card-id', 'NO.' + item.id), make('span', 'chip', item.genre));
   const title = make('h3', 'card-title', item.title);
   const en = make('p', 'english-title', item.englishTitle);
   en.lang = 'en';
   const launch = make('a', 'launch', 'PLAY');
   launch.href = './game' + item.id + '/';
   launch.setAttribute('aria-label', 'PLAY：' + item.title + 'を遊ぶ');
   const arrow = make('span', '', '→');
   arrow.setAttribute('aria-hidden', 'true');
   launch.append(arrow);
   const note = make('a', 'note-link', 'LAB NOTE');
   note.href = './note.html?game=' + item.id;
   note.setAttribute('aria-label', 'LAB NOTE：' + item.title + 'の研究記録');
   const actions = make('div', 'card-actions');
   actions.append(launch, note);
   info.append(meta, title, en, make('p', 'caption', item.caption), actions);
   const article = make('article', 'game-card' + (index === 0 ? ' featured' : ''));
   article.append(art, info);
   return article;
 }
 fetch('./data/games.json')
   .then(response => {
     if (!response.ok) throw new Error('HTTP ' + response.status);
     return response.json();
   })
   .then(validate)
   .then(records => {
     const batch = document.createDocumentFragment();
     records.forEach((item, index) => batch.append(card(item, index)));
     list.replaceChildren(batch);
     label.textContent = String(records.length);
     status.textContent = records.length ? '' : '登録された作品はまだありません。';
     status.hidden = records.length > 0;
   })
   .catch(() => {
     status.textContent = '作品一覧を読み込めませんでした。ページを再読み込みしてください。';
   })
   .finally(() => list.setAttribute('aria-busy', 'false'));
})();
