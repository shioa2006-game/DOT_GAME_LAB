(() => {
 'use strict';
 const find = id => document.getElementById(id);
 const status = find('note-status');
 const article = find('note-content');
 const id = new URLSearchParams(location.search).get('game');
 const element = (tag, value) => {
   const node = document.createElement(tag);
   if (value !== undefined) node.textContent = value;
   return node;
 };
 async function load(path, type) {
   const response = await fetch(path);
   if (!response.ok) throw new Error('HTTP ' + response.status);
   return response[type]();
 }
 function linkTarget(raw, base) {
   try {
     const url = new URL(raw, base);
     return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
   } catch { return null; }
 }
 // Deliberately limited Markdown grammar. Render only text and known DOM elements.
 function inline(parent, value, base) {
   const tokens = /\[([^\]\n]+)\]\(([^)\s]+)\)|\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`/g;
   let offset = 0;
   for (const match of value.matchAll(tokens)) {
     parent.append(value.slice(offset, match.index));
     if (match[1]) {
       const href = linkTarget(match[2], base);
       if (href) {
         const a = element('a', match[1]);
         a.href = href;
         parent.append(a);
       } else parent.append(match[1]);
     } else if (match[3]) parent.append(element('strong', match[3]));
     else if (match[4]) parent.append(element('em', match[4]));
     else parent.append(element('code', match[5]));
     offset = match.index + match[0].length;
   }
   parent.append(value.slice(offset));
 }
 function render(source, base) {
   const out = document.createDocumentFragment();
   let lines = source.replace(/^\uFEFF/, '').split(/\r?\n/);
   while (lines.length && !lines[0].trim()) lines.shift();
   if (lines.length && /^#\s+/.test(lines[0])) lines.shift();
   const heading = /^(#{1,5})\s+(.+)$/;
   const bullet = /^(-|\*|\d+\.)\s+(.+)$/;
   const fence = /^```/;
   let paragraph = [];
   let list = null;
   const flush = () => {
     if (!paragraph.length) return;
     const node = element('p');
     inline(node, paragraph.join(' '), base);
     out.append(node);
     paragraph = [];
   };
   for (let i = 0; i < lines.length; ++i) {
     const line = lines[i].trim();
     const title = heading.exec(line);
     const item = bullet.exec(line);
     if (!line || title || fence.test(line)) {
       flush();
       list = null;
       if (title) {
         const node = element('h' + Math.max(2, title[1].length));
         inline(node, title[2], base);
         out.append(node);
       } else if (fence.test(line)) {
         const body = [];
         while (++i < lines.length && !fence.test(lines[i].trim())) body.push(lines[i]);
         const pre = element('pre');
         pre.append(element('code', body.join('\n')));
         out.append(pre);
       }
     } else if (item) {
       flush();
       const tag = /^\d/.test(item[1]) ? 'OL' : 'UL';
       if (!list || list.tagName !== tag) {
         list = element(tag.toLowerCase());
         if (tag === 'OL') list.start = Number.parseInt(item[1], 10);
         out.append(list);
       }
       const node = element('li');
       inline(node, item[2], base);
       list.append(node);
     } else {
       list = null;
       paragraph.push(line);
     }
   }
   flush();
   return out;
 }
 async function show() {
   if (!id || !/^\d{3,8}$/.test(id)) {
     status.textContent = '作品を指定してください。ギャラリーから LAB NOTE を開けます。';
     return;
   }
   const records = await load('./data/games.json', 'json');
   const game = records.find(item => item.id === id);
   if (!game) {
     status.textContent = 'この作品は登録されていません。';
     return;
   }
   find('note-number').textContent = ' / NO.' + id;
   find('note-title').textContent = game.title;
   const english = find('note-english');
   english.textContent = game.englishTitle;
   english.hidden = !game.englishTitle;
   document.title = game.title + ' | LAB NOTE | DOT GAME LAB';
   const play = find('note-play');
   const path = './game' + id + '/';
   play.href = path;
   play.setAttribute('aria-label', 'PLAY：' + game.title + 'を遊ぶ');
   play.hidden = false;
   const sourcePath = new URL(path + 'LAB_NOTE.md', location.href);
   const source = await load(sourcePath.href, 'text');
   const body = render(source, sourcePath);
   if (!body.childNodes.length) throw new Error('Empty note');
   article.replaceChildren(body);
   article.hidden = false;
   find('note-source').href = sourcePath.href;
   find('note-source').hidden = false;
   status.hidden = true;
 }
 show().catch(() => {
   status.textContent = '研究記録を表示できません。時間をおいて再読み込みするか、ギャラリーに戻ってください。';
 });
})();
