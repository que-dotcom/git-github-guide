// はじめての Git と GitHub — ページ共通の動き
// 1) ユーザー名を入れると、コマンドの「ユーザー名」が自分の名前に置き換わる
// 2) コマンドのコピー
// 3) 左の目次と「できた」チェック（このブラウザの中だけに保存）

(function () {
  const USER_KEY = 'ggg-user';
  const DONE_KEY = 'ggg-done';
  const NAME_OK = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/;

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 保存できない環境では何もしない */ }
  }

  // ---------- 1) ユーザー名 ----------
  const input = document.querySelector('#gh-user');
  function applyUser(name) {
    document.querySelectorAll('.ph[data-ph="user"]').forEach((el) => {
      if (!el.dataset.label) el.dataset.label = el.textContent;
      el.textContent = name || el.dataset.label;
      el.classList.toggle('empty', !name);
    });
  }
  const saved = read(USER_KEY, '');
  applyUser(saved);
  if (input) {
    input.value = saved;
    input.addEventListener('input', () => {
      const v = input.value.trim().replace(/^@/, '');
      const ok = v === '' || NAME_OK.test(v);
      input.classList.toggle('bad', !ok);
      if (ok) { write(USER_KEY, v); applyUser(v); }
    });
  }

  // ---------- 2) コピー ----------
  document.querySelectorAll('.cmd, .prompt').forEach((box) => {
    const head = box.querySelector('.cmd-h');
    const pre = box.querySelector('pre');
    if (!head || !pre) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy';
    btn.textContent = 'コピー';
    btn.addEventListener('click', async () => {
      const text = pre.innerText.replace(/\n$/, '');
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text; document.body.append(ta); ta.select();
        document.execCommand('copy'); ta.remove();
      }
      btn.textContent = 'コピーしました';
      btn.classList.add('did');
      setTimeout(() => { btn.textContent = 'コピー'; btn.classList.remove('did'); }, 1600);
    });
    head.append(btn);
  });

  // ---------- 3) 目次と「できた」 ----------
  const side = document.querySelector('.side');
  const steps = [...document.querySelectorAll('.step[id]')];
  const checkable = steps.filter((s) => !s.hasAttribute('data-nocheck'));
  const done = read(DONE_KEY, {});
  if (!side || steps.length === 0) return;

  const ol = document.createElement('ol');
  const links = new Map();
  steps.forEach((sec) => {
    const h = sec.querySelector('h2');
    const no = h.querySelector('.no')?.textContent ?? '';
    const title = [...h.childNodes].filter((n) => !(n.classList && n.classList.contains('no')))
      .map((n) => n.textContent).join('').trim();
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '#' + sec.id;
    a.innerHTML = `<span class="n"></span><span class="t"></span><span class="ok">✓</span>`;
    a.querySelector('.n').textContent = no;
    a.querySelector('.t').textContent = title;
    li.append(a);
    ol.append(li);
    links.set(sec.id, a);

    if (sec.hasAttribute('data-nocheck')) return;
    const label = document.createElement('label');
    label.className = 'done-check';
    label.innerHTML = '<input type="checkbox"> この手順ができた';
    const box = label.querySelector('input');
    box.checked = !!done[sec.id];
    const sync = () => {
      sec.classList.toggle('is-done', box.checked);
      li.classList.toggle('done', box.checked);
    };
    box.addEventListener('change', () => {
      done[sec.id] = box.checked;
      if (!box.checked) delete done[sec.id];
      write(DONE_KEY, done);
      sync(); updateBar();
    });
    sync();
    sec.append(label);
  });
  side.append(ol);
  if (checkable.length === 0) return;

  const progress = document.createElement('div');
  progress.className = 'progress';
  progress.innerHTML = '<span></span><div class="bar"><i></i></div>';
  side.append(progress);
  function updateBar() {
    const n = checkable.filter((s) => done[s.id]).length;
    progress.querySelector('span').textContent = `この章：${n} / ${checkable.length} できた`;
    progress.querySelector('i').style.width = (n / checkable.length * 100) + '%';
  }
  updateBar();

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        links.forEach((a) => a.classList.remove('on'));
        links.get(e.target.id)?.classList.add('on');
      }
    });
  }, { rootMargin: '-80px 0px -65% 0px' });
  steps.forEach((s) => io.observe(s));
})();
