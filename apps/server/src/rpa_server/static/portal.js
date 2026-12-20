'use strict';
// 管理 Portal 的頁面互動：呼叫 /api、輪詢執行狀態、對話框；M4 加上登入與憑證、錄製、逐步調試、入參出參表單；
// M6 加上自由試驗場（DAG 畫布、組合場景管理與執行）；M9a 加上遠端 worker 頁與執行位置。
// M10.1：遠端 worker 頁改為裝置頁，新增與重新邀請都產生邀請（一次性、24 小時內有效）。
// M10.2：裝置頁也登記錄製端（/api/recorders），邀請的用法依裝置種類不同。
// 三段分工：領域管理的上移、下移；裝置頁替錄製端打開叢集管理、管理後台的選單。
// M14：管理後台的 API 用戶端（金鑰只顯示一次）；裝置頁的「允許 Agent 調試」「只允許無頭」。
// ADR 0027：管理後台的 Python 套件（草稿、找套件、檢查與發布、回到某一版、來源與測速）。
// 共用的外殼、對話框 modal()、提示 toast()、跳脫 esc() 來自設計系統的 shell.js。
(() => {
  const messages = JSON.parse(document.getElementById('messages').textContent);
  const qs = (selector, root = document) => root.querySelector(selector);
  const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];
  const path = value => encodeURIComponent(value);
  // 訊息裡的 {名稱} 換成值；字詞順序與標點由各語言的訊息決定，程式不拼接
  const fill = (template, values) =>
    template.replace(/\{(\w+)\}/g, (whole, key) => (key in values ? String(values[key]) : whole));

  async function api(method, url, body) {
    const options = {method, headers: {Accept: 'application/json'}};
    if (body !== undefined) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    }
    let response;
    try {
      response = await fetch(url, options);
    } catch {
      return {ok: false, status: 0, data: null};
    }
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    // 登入過期（M8）：回登入頁，登入後回到這一頁
    if (response.status === 401 && data && data.error && ['login_required', 'setup_required'].includes(data.error.code)) {
      location.assign('/login?next=' + encodeURIComponent(location.pathname + location.search));
    }
    return {ok: response.ok, status: response.status, data};
  }

  function errorMessage(result) {
    if (result.status === 0) return messages.network_error;
    const error = result.data && result.data.error;
    if (error && error.message) return error.message;
    const detail = result.data && result.data.detail;
    if (Array.isArray(detail) && detail.length) return detail.map(item => item.msg).join('；');
    return messages.save_failed;
  }

  // 重新載入後才顯示的提示
  function flash(text) {
    try { sessionStorage.setItem('rpa-flash', text); } catch { /* 無法儲存就不顯示 */ }
  }
  function showFlash() {
    let text = null;
    try {
      text = sessionStorage.getItem('rpa-flash');
      sessionStorage.removeItem('rpa-flash');
    } catch { text = null; }
    if (text) toast(text);
  }

  function confirmDialog(title, body, label, run) {
    modal(title, '<p>' + esc(body) + '</p>', {label, run});
  }

  function listItems(list, items) {
    list.innerHTML = items.map(item => '<li>' + esc(item) + '</li>').join('');
    list.closest('section').hidden = items.length === 0;
    if (items.length) list.closest('section').scrollIntoView({block: 'nearest'});
  }

  function newKey() {
    if (window.crypto && typeof crypto.randomUUID === 'function') return crypto.randomUUID();
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  // ---------------------------------------------------------------- 共用

  function localizeTimes() {
    const lang = document.documentElement.lang;
    qsa('time[datetime]').forEach(element => {
      const value = new Date(element.getAttribute('datetime'));
      if (!Number.isNaN(value.getTime())) element.textContent = value.toLocaleString(lang);
    });
  }

  function bindLanguage() {
    const select = qs('#language');
    if (!select) return;
    select.addEventListener('change', () => {
      const next = location.pathname + location.search;
      location.href = '/lang/' + path(select.value) + '?next=' + encodeURIComponent(next);
    });
  }

  // ---------------------------------------------------------------- 篩選選單

  // 每個選單是 <details>：點開勾選，按「套用」或關閉選單（點外面、Esc、再點一次按鈕）時有變動就套用
  function bindFilters() {
    qsa('form[data-filters]').forEach(form => {
      const menus = qsa('[data-filter-menu]', form);
      const state = menu => qsa('input[type=checkbox]', menu).map(box => box.checked).join();
      menus.forEach(menu => {
        let opened = state(menu);
        menu.addEventListener('toggle', () => {
          if (menu.open) {
            menus.filter(other => other !== menu).forEach(other => { other.open = false; });
            opened = state(menu);
            const search = qs('[data-filter-search]', menu);
            (search || qs('input', menu) || menu).focus();
          } else if (state(menu) !== opened) {
            form.requestSubmit();
          }
        });
        qs('[data-filter-clear]', menu).addEventListener('click', () => {
          qsa('input[type=checkbox]', menu).forEach(box => { box.checked = false; });
        });
        const search = qs('[data-filter-search]', menu);
        if (search) {
          search.addEventListener('input', () => {
            const words = search.value.trim().toLowerCase();
            qsa('.filter-options label', menu).forEach(label => {
              label.hidden = words !== '' && !label.textContent.toLowerCase().includes(words);
            });
          });
          // 搜尋框裡按 Enter 不送出表單
          search.addEventListener('keydown', event => { if (event.key === 'Enter') event.preventDefault(); });
        }
      });
      document.addEventListener('click', event => {
        menus.filter(menu => menu.open && !menu.contains(event.target)).forEach(menu => { menu.open = false; });
      });
      document.addEventListener('keydown', event => {
        if (event.key !== 'Escape') return;
        menus.filter(menu => menu.open).forEach(menu => {
          menu.open = false;
          qs('summary', menu).focus();
        });
      });
    });
  }

  async function refreshSceneSummary(scene) {
    if (!qs('#scene-versions')) return;
    const response = await fetch('/scenes/' + path(scene));
    if (!response.ok) return;
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    for (const id of ['scene-versions', 'scene-release-status', 'page-actions', 'script-count-steps', 'script-count-verify', 'attachments']) {
      const next = qs('#' + id, page), current = qs('#' + id);
      if (next && current) current.replaceWith(next);
    }
    bindPublish(); localizeTimes();
  }

  function bindPublish() {
    qsa('[data-action="publish"]').forEach(button => {
      if (button.dataset.bound) return;
      button.dataset.bound = '1';
      button.addEventListener('click', () => {
        const scene = button.dataset.scene;
        const number = button.dataset.revision;
        confirmDialog(messages.publish_title + ' v' + number, messages.publish_body, messages.publish_action, async () => {
          const result = await api('POST', '/api/scenes/' + path(scene) + '/revisions/' + path(number) + '/publish');
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          button.disabled = true;
          button.textContent = messages.published;
          let notice = qs('#publish-result');
          if (!notice) { notice = document.createElement('div'); notice.id = 'publish-result'; notice.className = 'notice contract-next'; qs('#main').append(notice); }
          notice.innerHTML = '<span>' + esc(messages.published + ' · ' + scene + ' v' + number) + '</span><a class="button primary" href="/scenes/' + path(scene) + '/run?purpose=execution">' + esc(messages.run_published) + '</a>';
          await refreshSceneSummary(scene);
          notice.scrollIntoView({block: 'nearest'});
        });
      });
    });
  }

  // ---------------------------------------------------------------- 場景清單

  function bindScenes() {
    const importButton = qs('[data-action="import"]');
    if (importButton) {
      importButton.addEventListener('click', async () => {
        importButton.disabled = true;
        const result = await api('POST', '/api/scenes/import', {domainId: importButton.dataset.domain || null});
        importButton.disabled = false;
        if (!result.ok) return toast(errorMessage(result));
        flash(fill(messages.imported, {ids: result.data.imported.join(messages.list_separator) || '—'}));
        location.reload();
      });
    }
    // 重新載入領域資料夾（M11）：在資料夾外面改了檔案之後
    const reloadButton = qs('[data-action="reload-domain"]');
    if (reloadButton) {
      reloadButton.addEventListener('click', async () => {
        busy(reloadButton, true);
        const result = await api('POST', '/api/domains/' + path(reloadButton.dataset.domain) + '/reload');
        if (!result.ok) {
          busy(reloadButton, false);
          return toast(errorMessage(result));
        }
        location.reload();
      });
    }
    const newButton = qs('[data-action="new-scene"]');
    if (newButton) {
      newButton.addEventListener('click', () => {
        modal(messages.create_title, qs('#new-scene-form').innerHTML, {
          label: messages.create_action,
          run: async () => {
            const dialog = qs('#dialog-content');
            const value = name => qs('[name="' + name + '"]', dialog).value.trim();
            const result = await api('POST', '/api/scenes', {
              id: value('id'), name: value('name'), category: value('category') || null,
              domainId: newButton.dataset.domain || null, folderId: newButton.dataset.folder || null,
            });
            if (!result.ok) {
              qs('.form-error', dialog).textContent = errorMessage(result);
              return;
            }
            location.href = '/scenes/' + path(result.data.id) + '/edit';
          },
        });
        const first = qs('#dialog-content input');
        if (first) first.focus();
      });
    }
  }

  // ---------------------------------------------------------------- 場景管理的文件夾（2026-11-30）

  // 領域頁的兩種視圖（圖標、列表）都在頁面上：這裡依目前的位置（根目錄或文件夾）、搜尋與列表排序
  // 顯示其中一部分，並處理選取、拖放、右鍵選單、移到…、新增、改名與刪除文件夾。
  // 寫入後重新取一次這一頁，換掉場景區（不整頁重新載入，捲動位置不變），再顯示可以「復原」的提示。
  const SCENE_VIEW_COOKIE = 'rpa_scene_view';
  const STATUS_ORDER = {failed: 0, timed_out: 0, needs_login: 1, cancelled: 2, queued: 3, running: 3, passed: 4};

  function bindFolders() {
    const root = qs('#scene-browser');
    if (!root) return;
    const domain = root.dataset.domain;
    const here = root.dataset.folder || null;
    const editable = 'editable' in root.dataset;
    const searchBox = qs('#scene-search');
    const title = qs('#title');
    const store = {
      get(key, fallback) {
        try { const value = localStorage.getItem(key); return value === null ? fallback : JSON.parse(value); } catch { return fallback; }
      },
      set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 不能儲存時只在這次有效 */ }
      },
    };
    const openKey = 'rpa-folder-open:' + domain;
    const expanded = new Set(store.get(openKey, []));
    let sort = store.get('rpa-scene-sort', {key: 'order', dir: 1});
    let view = root.dataset.view;
    let selected = new Set();
    let anchor = null;
    let query = '';
    let dragging = [];
    let menu = null;
    let undoTimer;
    const original = {title: title ? title.textContent : '', count: qs('#scene-count') ? qs('#scene-count').innerHTML : ''};

    const folderApi = id => '/api/domains/' + path(domain) + '/folders' + (id ? '/' + path(id) : '');
    const folderUrl = id => '/domains/' + path(domain) + '/folders/' + path(id);
    const keyOf = item => item.dataset.item + ':' + item.dataset.id;
    const currentView = () => qs(view === 'list' ? '#scene-list' : '#cards', root);
    const visibleItems = () => {
      const container = currentView();
      return container ? qsa('[data-item]', container).filter(item => !item.hidden) : [];
    };
    const sceneItems = id => qsa('[data-item="scene"][data-id="' + CSS.escape(id) + '"]', root);
    const folderOf = id => (sceneItems(id)[0] || {dataset: {}}).dataset.folder || null;
    const folderData = () => {
      try { return JSON.parse(qs('#folder-data').textContent); } catch { return []; }
    };
    const folderName = id => (folderData().find(item => item.id === id) || {name: id}).name;
    const selectedScenes = () => [...selected].filter(key => key.startsWith('scene:')).map(key => key.slice(6));
    const matches = item => item.dataset.search.includes(query);

    // ------------------------------------------------ 顯示

    function sortValue(row) {
      if (sort.key === 'name') return row.dataset.name.toLowerCase();
      if (sort.key === 'category') return (row.dataset.category || '￿').toLowerCase();
      if (sort.key === 'status') return STATUS_ORDER[row.dataset.status] ?? 5;
      if (sort.key === 'last') return row.dataset.last || '';
      return Number(row.dataset.order);
    }
    function compare(a, b) {
      const x = sortValue(a);
      const y = sortValue(b);
      const result = typeof x === 'number' ? x - y : x.localeCompare(y, document.documentElement.lang || undefined);
      return (result || Number(a.dataset.order) - Number(b.dataset.order)) * sort.dir;
    }

    function arrangeRows(searching) {
      const list = qs('#scene-list', root);
      if (!list) return;
      const body = qs('tbody', list);
      const rows = qsa(':scope > tr', body);
      const folders = rows.filter(row => row.dataset.item === 'folder');
      const scenes = rows.filter(row => row.dataset.item === 'scene').sort(compare);
      const order = [];
      const place = (row, shown, child) => {
        row.hidden = !shown;
        row.classList.toggle('child-row', child);
        order.push(row);
      };
      if (searching) {
        folders.forEach(row => place(row, false, false));
        scenes.forEach(row => place(row, matches(row), false));
      } else if (here) {
        scenes.forEach(row => place(row, row.dataset.folder === here, false));
      } else {
        const known = new Set(folders.map(row => row.dataset.id));
        folders.forEach(row => {
          const open = expanded.has(row.dataset.id);
          place(row, true, false);
          const toggle = qs('[data-toggle]', row);
          if (toggle) toggle.setAttribute('aria-expanded', String(open));
          scenes.filter(scene => scene.dataset.folder === row.dataset.id).forEach(scene => place(scene, open, true));
        });
        scenes.filter(scene => !scene.dataset.folder).forEach(scene => place(scene, true, false));
        scenes.filter(scene => scene.dataset.folder && !known.has(scene.dataset.folder)).forEach(scene => place(scene, false, false));
      }
      body.append(...order);
      qsa('[data-sort]', list).forEach(button => {
        const cell = button.closest('th');
        if (button.dataset.sort === sort.key) cell.setAttribute('aria-sort', sort.dir > 0 ? 'ascending' : 'descending');
        else cell.removeAttribute('aria-sort');
      });
    }

    function apply() {
      const searching = query !== '';
      root.classList.toggle('searching', searching);
      const grid = qs('#cards', root);
      const list = qs('#scene-list', root);
      if (grid) grid.hidden = view !== 'icons';
      if (list) list.hidden = view !== 'list';
      qsa('.view-switch [data-view]').forEach(button => {
        const on = button.dataset.view === view;
        button.classList.toggle('active', on);
        button.setAttribute('aria-pressed', String(on));
      });
      if (grid) {
        qsa('[data-item]', grid).forEach(item => {
          if (item.dataset.item === 'folder') item.hidden = searching;
          else item.hidden = searching ? !matches(item) : (here ? item.dataset.folder !== here : Boolean(item.dataset.folder));
        });
      }
      arrangeRows(searching);
      const shown = visibleItems();
      qs('#browser-no-match', root).hidden = !(searching && shown.length === 0);
      qs('#browser-empty', root).hidden = searching || shown.length > 0;
      const count = qs('#scene-count');
      if (title) title.textContent = searching ? fill(messages.folder_search_title, {query: searchBox.value.trim()}) : original.title;
      if (count) {
        if (searching) count.textContent = fill(messages.folder_search_count, {count: shown.filter(item => item.dataset.item === 'scene').length});
        else count.innerHTML = original.count;
      }
      const visible = new Set(shown.map(keyOf));
      selected = new Set([...selected].filter(key => visible.has(key)));
      paintSelection();
    }

    function paintSelection() {
      qsa('[data-item]', root).forEach(item => {
        const on = selected.has(keyOf(item));
        item.classList.toggle('is-selected', on);
        const box = qs('[data-check]', item);
        if (box) box.checked = on;
      });
      const bar = qs('#selection-bar', root);
      if (!bar) return;
      bar.hidden = !editable || selected.size === 0;
      if (bar.hidden) return;
      bar.innerHTML = '<strong>' + esc(fill(messages.folder_selected, {count: selected.size})) + '</strong>'
        + '<button class="text-btn" type="button" data-bar="move">' + esc(messages.folder_move) + '</button>'
        + '<button class="text-btn" type="button" data-bar="new">' + esc(messages.folder_with_selection) + '</button>'
        + '<span class="grow"></span>'
        + '<button class="text-btn" type="button" data-bar="clear">' + esc(messages.folder_clear) + '</button>';
    }

    // 寫入之後：重新取這一頁，換掉場景區、數量與文件夾清單
    async function refresh() {
      let html;
      try {
        const response = await fetch(location.href, {headers: {Accept: 'text/html'}});
        if (!response.ok) throw new Error(String(response.status));
        html = await response.text();
      } catch {
        location.reload();
        return;
      }
      const page = new DOMParser().parseFromString(html, 'text/html');
      const fresh = page.getElementById('scene-browser');
      if (!fresh) {
        location.reload();
        return;
      }
      root.innerHTML = fresh.innerHTML;
      for (const id of ['scene-count', 'description', 'folder-data']) {
        const next = page.getElementById(id);
        const now = document.getElementById(id);
        if (next && now) now.innerHTML = next.innerHTML;
      }
      original.count = qs('#scene-count') ? qs('#scene-count').innerHTML : '';
      selected = new Set();
      anchor = null;
      localizeTimes();
      apply();
    }

    function undoToast(text, undo) {
      clearTimeout(undoTimer);
      toast(text);
      if (!undo) return;
      const box = qs('#toast');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'toast-action';
      button.textContent = messages.folder_undo;
      button.addEventListener('click', async () => {
        box.hidden = true;
        await undo();
      }, {once: true});
      box.append(button);
      clearTimeout(toastTimer); // shell.js 的計時器：有「復原」時多留幾秒
      undoTimer = setTimeout(() => { box.hidden = true; }, 6000);
    }

    // ------------------------------------------------ 寫入

    async function moveScenes(ids, folderId) {
      const scenes = ids.filter(id => folderOf(id) !== folderId);
      if (!scenes.length) return;
      const result = await api('POST', '/api/domains/' + path(domain) + '/scenes/move', {sceneIds: scenes, folderId});
      if (!result.ok) return toast(errorMessage(result));
      const previous = result.data.previous || {};
      await refresh();
      const text = folderId
        ? fill(messages.folder_moved, {count: scenes.length, name: folderName(folderId)})
        : fill(messages.folder_moved_root, {count: scenes.length});
      undoToast(text, async () => {
        const groups = new Map();
        for (const [scene, folder] of Object.entries(previous)) groups.set(folder || '', [...(groups.get(folder || '') || []), scene]);
        for (const [folder, list] of groups) {
          const back = await api('POST', '/api/domains/' + path(domain) + '/scenes/move', {sceneIds: list, folderId: folder || null});
          if (!back.ok) return toast(errorMessage(back));
        }
        await refresh();
        toast(messages.folder_undone);
      });
    }

    function nameField(dialog, run) {
      const input = qs('[name="name"]', dialog);
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
          event.preventDefault();
          run();
        }
      });
      input.focus();
      input.select();
    }

    function newFolder(scenes) {
      const used = new Set(folderData().map(item => item.name.toLowerCase()));
      let name = messages.folder_default_name;
      for (let number = 2; used.has(name.toLowerCase()); number += 1) name = messages.folder_default_name + ' ' + number;
      const body = '<label>' + esc(messages.folder_name) + '<input type="text" name="name" required maxlength="100" autocomplete="off" value="' + esc(name) + '"></label>'
        + (scenes.length ? '<p class="hint">' + esc(fill(messages.folder_new_with, {count: scenes.length})) + '</p>' : '')
        + '<p class="form-error" role="alert"></p>';
      const run = async () => {
        const dialog = qs('#dialog-content');
        const result = await api('POST', folderApi(null), {name: qs('[name="name"]', dialog).value, sceneIds: scenes});
        if (!result.ok) {
          qs('.form-error', dialog).textContent = errorMessage(result);
          return;
        }
        $('#dialog').close();
        await refresh();
        toast(fill(messages.folder_created, {name: result.data.name}));
      };
      modal(messages.folder_new_title, body, {label: messages.folder_create, run});
      nameField(qs('#dialog-content'), run);
    }

    function moveDialog(scenes) {
      if (!scenes.length) return toast(messages.folder_pick_scenes);
      const current = new Set(scenes.map(id => folderOf(id) || ''));
      const icon = qs('#folder-icon') ? qs('#folder-icon').innerHTML : '';
      const home = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 11 12 4l9 7v9H3z"/></svg>';
      const options = [['', messages.folder_root, home], ...folderData().map(item => [item.id, item.name, icon])];
      const first = (options.find(([id]) => !current.has(id)) || options[0])[0];
      const heading = fill(messages.folder_move_title, {count: scenes.length});
      const body = '<fieldset class="move-options"><legend class="visually-hidden">' + esc(heading) + '</legend>'
        + options.map(([id, name, mark]) => '<label><input type="radio" name="to" value="' + esc(id) + '"' + (id === first ? ' checked' : '') + '>' + mark
          + '<span>' + esc(name) + (current.size === 1 && current.has(id) ? ' <span class="muted">' + esc(messages.folder_current) + '</span>' : '') + '</span></label>').join('')
        + '</fieldset>';
      modal(heading, body, {
        label: messages.folder_move_action,
        run: async () => {
          const choice = qs('#dialog-content input[name="to"]:checked');
          if (!choice) return;
          $('#dialog').close();
          await moveScenes(scenes, choice.value || null);
        },
      });
      const checked = qs('#dialog-content input[name="to"]:checked');
      if (checked) checked.focus();
    }

    function deleteFolder(item) {
      const id = item.dataset.id;
      const name = item.dataset.name;
      const count = Number(item.dataset.count || 0);
      const body = count ? fill(messages.folder_delete_body, {count}) : messages.folder_delete_empty;
      confirmDialog(fill(messages.folder_delete_title, {name}), body, messages.folder_delete_action, async () => {
        const result = await api('DELETE', folderApi(id));
        $('#dialog').close();
        if (!result.ok) return toast(errorMessage(result));
        expanded.delete(id);
        store.set(openKey, [...expanded]);
        const moved = result.data.moved || [];
        await refresh();
        undoToast(fill(messages.folder_deleted, {name, count: moved.length}), async () => {
          const again = await api('POST', folderApi(null), {name, sceneIds: moved});
          if (!again.ok) return toast(errorMessage(again));
          await refresh();
          toast(messages.folder_undone);
        });
      });
    }

    function startRename(item) {
      closeMenu();
      const link = qs('[data-folder-name]', item);
      if (!link || qs('.rename-input', item)) return;
      const id = item.dataset.id;
      const old = item.dataset.name;
      const input = document.createElement('input');
      input.className = 'rename-input';
      input.maxLength = 100;
      input.value = old;
      input.setAttribute('aria-label', messages.folder_name);
      link.hidden = true;
      link.after(input);
      input.focus();
      input.select();
      let done = false;
      const finish = async save => {
        if (done) return;
        done = true;
        const name = input.value.trim();
        input.remove();
        link.hidden = false;
        if (!save || !name || name === old) {
          item.focus();
          return;
        }
        const result = await api('PATCH', folderApi(id), {name});
        if (!result.ok) return toast(errorMessage(result));
        await refresh();
        undoToast(fill(messages.folder_renamed, {name: result.data.name}), async () => {
          const back = await api('PATCH', folderApi(id), {name: old});
          if (!back.ok) return toast(errorMessage(back));
          await refresh();
          toast(messages.folder_undone);
        });
      };
      input.addEventListener('keydown', event => {
        event.stopPropagation();
        if (event.key === 'Enter') {
          event.preventDefault();
          finish(true);
        } else if (event.key === 'Escape') {
          event.preventDefault();
          finish(false);
        }
      });
      input.addEventListener('blur', () => finish(true));
      ['click', 'dblclick', 'contextmenu'].forEach(type => input.addEventListener(type, event => event.stopPropagation()));
    }

    // ------------------------------------------------ 右鍵選單

    function closeMenu() {
      if (!menu) return;
      menu.remove();
      menu = null;
      qsa('[data-more][aria-expanded="true"]', root).forEach(button => button.setAttribute('aria-expanded', 'false'));
    }

    function openMenu(item, x, y, opener) {
      closeMenu();
      const key = keyOf(item);
      if (!selected.has(key)) {
        selected = new Set([key]);
        anchor = key;
        paintSelection();
      }
      const folder = item.dataset.item === 'folder';
      const scenes = selectedScenes();
      const debug = qs('a[data-action="debug"]', item);
      const run = qs('a[data-action="run"]', item);
      const entries = folder
        ? [['open', messages.folder_open], ['rename', messages.folder_rename], null, ['delete', messages.folder_delete, 'danger']]
        : [
          ['open', messages.folder_open],
          ['move', scenes.length > 1 ? fill(messages.folder_move_title, {count: scenes.length}) : messages.folder_move],
          ...(scenes.some(id => folderOf(id)) ? [['out', messages.folder_move_out]] : []),
          ['new', messages.folder_with_selection],
          ...(debug || run ? [null] : []),
          ...(debug ? [['debug', messages.folder_debug]] : []),
          ...(run ? [['run', messages.folder_run]] : []),
        ];
      menu = document.createElement('div');
      menu.className = 'context-menu';
      menu.setAttribute('role', 'menu');
      menu.innerHTML = entries.map(entry => entry
        ? '<button type="button" role="menuitem" data-menu="' + entry[0] + '"' + (entry[2] ? ' class="' + entry[2] + '"' : '') + '>' + esc(entry[1]) + '</button>'
        : '<hr>').join('');
      document.body.append(menu);
      const box = menu.getBoundingClientRect();
      menu.style.left = Math.max(8, Math.min(x, innerWidth - box.width - 8)) + 'px';
      menu.style.top = Math.max(8, Math.min(y, innerHeight - box.height - 8)) + 'px';
      if (opener) opener.setAttribute('aria-expanded', 'true');
      const back = opener || item;
      menu.addEventListener('click', event => {
        const action = event.target.closest('[data-menu]')?.dataset.menu;
        if (!action) return;
        closeMenu();
        if (action === 'open') location.href = folder ? folderUrl(item.dataset.id) : '/scenes/' + path(item.dataset.id);
        else if (action === 'rename') startRename(item);
        else if (action === 'delete') deleteFolder(item);
        else if (action === 'move') moveDialog(scenes);
        else if (action === 'out') moveScenes(scenes, null);
        else if (action === 'new') newFolder(scenes);
        else if (action === 'debug') location.href = debug.href;
        else if (action === 'run') location.href = run.href;
      });
      menu.addEventListener('keydown', event => {
        const buttons = qsa('button', menu);
        const index = buttons.indexOf(document.activeElement);
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          const step = event.key === 'ArrowDown' ? 1 : -1;
          buttons[(index + step + buttons.length) % buttons.length].focus();
        } else if (event.key === 'Escape' || event.key === 'Tab') {
          event.preventDefault();
          closeMenu();
          back.focus();
        }
      });
      qs('button', menu).focus();
    }

    // ------------------------------------------------ 事件

    root.addEventListener('click', event => {
      const target = event.target;
      const sortButton = target.closest('[data-sort]');
      if (sortButton) {
        const key = sortButton.dataset.sort;
        sort = sort.key === key ? {key, dir: -sort.dir} : {key, dir: 1};
        store.set('rpa-scene-sort', sort);
        apply();
        return;
      }
      const toggle = target.closest('[data-toggle]');
      if (toggle) {
        const id = toggle.closest('[data-item]').dataset.id;
        if (expanded.has(id)) expanded.delete(id); else expanded.add(id);
        store.set(openKey, [...expanded]);
        apply();
        return;
      }
      const more = target.closest('[data-more]');
      if (more) {
        const rect = more.getBoundingClientRect();
        openMenu(more.closest('[data-item]'), rect.left, rect.bottom + 4, more);
        return;
      }
      if (!editable) return;
      const item = target.closest('[data-item]');
      const box = target.closest('[data-check]');
      if (!item) {
        if (!target.closest('a,button,input,select,label,summary') && !event.metaKey && !event.ctrlKey && !event.shiftKey && selected.size) {
          selected = new Set();
          paintSelection();
        }
        return;
      }
      if (!box && target.closest('a,button,input,select,label,.disabled-hint')) return; // 連結與按鈕照常
      const key = keyOf(item);
      if (event.shiftKey && anchor) {
        const keys = visibleItems().map(keyOf);
        const from = keys.indexOf(anchor);
        const to = keys.indexOf(key);
        if (from >= 0 && to >= 0) keys.slice(Math.min(from, to), Math.max(from, to) + 1).forEach(each => selected.add(each));
      } else if (event.metaKey || event.ctrlKey || box) {
        if (selected.has(key)) selected.delete(key); else selected.add(key);
        anchor = key;
      } else {
        selected = new Set([key]);
        anchor = key;
      }
      paintSelection();
    });

    root.addEventListener('dblclick', event => {
      if (event.target.closest('a,button,input,select,label')) return;
      const item = event.target.closest('[data-item]');
      if (item) location.href = item.dataset.item === 'folder' ? folderUrl(item.dataset.id) : '/scenes/' + path(item.dataset.id);
    });

    root.addEventListener('contextmenu', event => {
      if (!editable || event.target.closest('input')) return; // 要在新分頁打開時用中鍵或 ⌘／Ctrl＋點選
      const item = event.target.closest('[data-item]');
      if (!item) return;
      event.preventDefault();
      openMenu(item, event.clientX, event.clientY, null);
    });

    root.addEventListener('keydown', event => {
      const item = event.target.closest('[data-item]');
      if (!item || event.target !== item) return;
      const key = keyOf(item);
      if (event.key === 'Enter') {
        event.preventDefault();
        if (editable && item.dataset.item === 'folder' && selected.size === 1 && selected.has(key)) startRename(item);
        else location.href = item.dataset.item === 'folder' ? folderUrl(item.dataset.id) : '/scenes/' + path(item.dataset.id);
      } else if (event.key === 'F2' && editable && item.dataset.item === 'folder') {
        event.preventDefault();
        startRename(item);
      } else if (event.key === ' ' && editable) {
        event.preventDefault();
        if (selected.has(key)) selected.delete(key); else selected.add(key);
        anchor = key;
        paintSelection();
      } else if (editable && (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))) {
        event.preventDefault();
        const rect = item.getBoundingClientRect();
        openMenu(item, rect.left + 16, rect.top + 16, null);
      }
    });

    // 拖放：把場景（或選取的多個場景）拖到文件夾，或拖到麵包屑的領域名稱移回根目錄
    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost';
    document.body.append(ghost);
    const clearDrag = () => {
      dragging = [];
      qsa('.is-dragging,.drop-target').forEach(element => element.classList.remove('is-dragging', 'drop-target'));
    };
    root.addEventListener('dragstart', event => {
      const item = editable && event.target.closest ? event.target.closest('[data-item="scene"]') : null;
      if (!item) return;
      const key = keyOf(item);
      if (!selected.has(key)) {
        selected = new Set([key]);
        anchor = key;
        paintSelection();
      }
      dragging = selectedScenes();
      const label = qs('h2 a, .row-name > a', item);
      ghost.textContent = dragging.length > 1 ? fill(messages.folder_drag_count, {count: dragging.length}) : (label ? label.textContent : item.dataset.id);
      event.dataTransfer.effectAllowed = 'move';
      try {
        event.dataTransfer.clearData();
        event.dataTransfer.setData('text/plain', dragging.join('\n'));
        event.dataTransfer.setDragImage(ghost, 12, 12);
      } catch { /* 舊瀏覽器只是沒有拖動圖像 */ }
      requestAnimationFrame(() => dragging.forEach(id => sceneItems(id).forEach(element => element.classList.add('is-dragging'))));
    });
    root.addEventListener('dragend', clearDrag);
    const dropFolder = event => (event.target.closest ? event.target.closest('[data-item="folder"]') : null);
    root.addEventListener('dragover', event => {
      const target = dragging.length ? dropFolder(event) : null;
      qsa('.drop-target', root).forEach(element => { if (element !== target) element.classList.remove('drop-target'); });
      if (!target) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      target.classList.add('drop-target');
    });
    root.addEventListener('dragleave', event => {
      const target = dropFolder(event);
      if (target && !target.contains(event.relatedTarget)) target.classList.remove('drop-target');
    });
    root.addEventListener('drop', event => {
      const target = dragging.length ? dropFolder(event) : null;
      if (!target) return;
      event.preventDefault();
      const ids = dragging;
      clearDrag();
      moveScenes(ids, target.dataset.id);
    });
    const crumbRoot = qs('#crumb [data-drop-root]');
    if (crumbRoot && editable) {
      crumbRoot.addEventListener('dragover', event => {
        if (!dragging.length) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
        crumbRoot.classList.add('drop-target');
      });
      crumbRoot.addEventListener('dragleave', () => crumbRoot.classList.remove('drop-target'));
      crumbRoot.addEventListener('drop', event => {
        if (!dragging.length) return;
        event.preventDefault();
        const ids = dragging;
        clearDrag();
        moveScenes(ids, null);
      });
    }

    root.addEventListener('click', event => {
      const action = event.target.closest('[data-bar]')?.dataset.bar;
      if (action === 'clear') {
        selected = new Set();
        paintSelection();
      } else if (action === 'move') {
        moveDialog(selectedScenes());
      } else if (action === 'new') {
        const scenes = selectedScenes();
        if (!scenes.length) return toast(messages.folder_pick_scenes);
        newFolder(scenes);
      }
    });

    const newButton = qs('[data-action="new-folder"]');
    if (newButton) newButton.addEventListener('click', () => newFolder([]));

    qsa('.view-switch [data-view]').forEach(button => button.addEventListener('click', () => {
      view = button.dataset.view;
      document.cookie = SCENE_VIEW_COOKIE + '=' + view + '; path=/; max-age=31536000; samesite=lax';
      const url = new URL(location.href);
      if (url.searchParams.has('view')) {
        url.searchParams.set('view', view);
        history.replaceState(null, '', url);
      }
      apply();
    }));

    if (searchBox) {
      searchBox.addEventListener('input', () => {
        query = searchBox.value.trim().toLowerCase();
        apply();
      });
    }

    document.addEventListener('keydown', event => {
      if ($('#dialog').open) return;
      const active = document.activeElement;
      const typing = active && (/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName) || active.isContentEditable);
      if (event.key === 'Escape') {
        if (menu) {
          closeMenu();
        } else if (!typing && selected.size) {
          selected = new Set();
          paintSelection();
        }
      } else if (editable && !typing && (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        visibleItems().forEach(item => selected.add(keyOf(item)));
        paintSelection();
      }
    });
    document.addEventListener('click', event => {
      if (menu && !menu.contains(event.target) && !event.target.closest('[data-more]')) closeMenu();
    });
    addEventListener('scroll', closeMenu, {passive: true});
    addEventListener('resize', closeMenu);

    apply();
  }

  // ---------------------------------------------------------------- 場景詳情

  function bindSceneSettings() {
    const form = qs('form[data-action="scene-settings"]');
    if (!form) return;
    // 文件夾屬於領域：換了領域時文件夾停用，場景放在新領域的根目錄（2026-11-30）
    const folder = form.elements.namedItem('folderId');
    const domainSelect = form.elements.namedItem('domainId');
    if (folder) {
      domainSelect.addEventListener('change', () => {
        const same = domainSelect.value === folder.dataset.domain;
        folder.disabled = !same;
        if (!same) folder.value = '';
      });
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const value = form.elements.namedItem('baseUrl').value.trim();
      const domain = domainSelect.value;
      const body = {baseUrl: value || null, domainId: domain || null};
      if (folder && !folder.disabled) body.folderId = folder.value || null;
      const result = await api('PATCH', '/api/scenes/' + path(form.dataset.scene), body);
      if (!result.ok) return toast(errorMessage(result));
      flash(messages.saved);
      location.reload();
    });
  }

  // ---------------------------------------------------------------- 領域管理

  // 領域與專案共用：新增時多一個代號欄位，編輯時預填名稱與說明
  function nameDialog(template, title, values, run) {
    modal(title, qs(template).innerHTML, {label: messages.save, run});
    const dialog = qs('#dialog-content');
    const editing = values !== null;
    qsa('[data-new-only]', dialog).forEach(element => { element.hidden = editing; });
    if (editing) {
      qs('[name="name"]', dialog).value = values.name;
      qs('[name="description"]', dialog).value = values.description;
    }
    const first = qs(editing ? '[name="name"]' : '[name="id"]', dialog);
    if (first) first.focus();
    return dialog;
  }

  // 清單的順序（領域、專案）：上移、下移立刻儲存；一次存一個，送出當下的整個順序
  function bindOrder(table, action, key, url) {
    if (!table) return;
    const rows = () => qsa('tbody tr[data-' + key + ']', table);
    const refresh = () => rows().forEach((row, index, all) => {
      qs('[data-order-number]', row).textContent = String(index + 1);
      qs('[data-direction="up"]', row).disabled = index === 0;
      qs('[data-direction="down"]', row).disabled = index === all.length - 1;
    });
    let saving = Promise.resolve();
    table.addEventListener('click', event => {
      const button = event.target.closest('[data-action="' + action + '"]');
      if (!button || button.disabled) return;
      const row = button.closest('tr');
      const up = button.dataset.direction === 'up';
      const other = up ? row.previousElementSibling : row.nextElementSibling;
      if (!other) return;
      if (up) other.before(row); else other.after(row);
      refresh();
      // 移動後焦點會掉：留在同一個按鈕，到頂或到底時換到另一個
      (button.disabled ? qs('[data-action="' + action + '"]:not(:disabled)', row) : button).focus();
      const ids = rows().map(item => item.dataset[key]);
      saving = saving.then(async () => {
        const result = await api('PUT', url, {ids});
        if (!result.ok) {
          flash(errorMessage(result));
          location.reload();
          return;
        }
        toast(messages.saved);
      });
    });
  }

  function bindDomains() {
    const create = qs('[data-action="new-domain"]');
    if (create) {
      create.addEventListener('click', () => {
        const dialog = nameDialog('#domain-form', messages.domain_create_title, null, async () => {
          const value = name => qs('[name="' + name + '"]', dialog).value.trim();
          const result = await api('POST', '/api/domains', {id: value('id'), name: value('name'), description: value('description') || null});
          if (!result.ok) {
            qs('.form-error', dialog).textContent = errorMessage(result);
            return;
          }
          location.href = '/domains/' + path(result.data.id);
        });
      });
    }
    // 從 git 新增領域（M11 PR 3）：先測試連線，遠端有 pack.yaml 就預填代號與名稱
    const fromGit = qs('[data-action="new-domain-git"]');
    if (fromGit) {
      fromGit.addEventListener('click', () => {
        modal(messages.domain_git_title, qs('#domain-git-form').innerHTML, {
          label: messages.domain_git_action,
          run: async () => {
            const dialog = qs('#dialog-content');
            const action = $('#dialog-action');
            const body = sourceBody(dialog);
            body.id = qs('[name="id"]', dialog).value.trim();
            body.name = qs('[name="name"]', dialog).value.trim() || null;
            delete body.privateKey;
            action.disabled = true;
            const result = await api('POST', '/api/domains/from-git', body);
            action.disabled = false;
            if (!result.ok) {
              qs('.form-error', dialog).textContent = syncError(result);
              return;
            }
            location.href = '/domains/' + path(result.data.id) + '/sync';
          },
        });
        const dialog = qs('#dialog-content');
        showAuth(dialog);
        const probe = qs('[data-action="probe-git"]', dialog);
        probe.addEventListener('click', async () => {
          const output = qs('[data-probe-result]', dialog);
          busy(probe, true);
          output.textContent = '';
          const body = sourceBody(dialog);
          delete body.privateKey;
          const result = await api('POST', '/api/git/probe', body);
          busy(probe, false);
          if (!result.ok) {
            qs('.form-error', dialog).textContent = errorMessage(result);
            return;
          }
          qs('.form-error', dialog).textContent = '';
          output.textContent = result.data.message;
          const id = qs('[name="id"]', dialog);
          const name = qs('[name="name"]', dialog);
          if (result.data.packId) id.value = result.data.packId;
          if (result.data.packName && !name.value.trim()) name.value = result.data.packName;
          if (!id.value.trim()) id.value = qs('[name="directory"]', dialog).value.trim().split('/').pop().toLowerCase();
        });
        qs('[name="url"]', dialog).focus();
      });
      // 組合場景的依賴提示「從 git 新增」帶著 pack.yaml 記的倉庫與目錄過來（M11 收尾）
      const wanted = new URLSearchParams(location.search);
      if (wanted.get('from-git') === '1') {
        fromGit.click();
        const dialog = qs('#dialog-content');
        ['url', 'directory', 'branch', 'id'].forEach(name => {
          const field = qs('[name="' + name + '"]', dialog);
          if (field && wanted.get(name)) field.value = wanted.get(name);
        });
        history.replaceState(null, '', location.pathname);
      }
    }
    const rename = qs('[data-action="rename-server"]');
    if (rename) {
      rename.addEventListener('click', () => {
        const html = '<label>' + esc(messages.server_name) + '<input name="name" maxlength="100" value="' + esc(rename.dataset.name) + '"></label><p class="form-error" role="alert"></p>';
        modal(messages.server_rename_title, html, {
          label: messages.save,
          run: async () => {
            const dialog = qs('#dialog-content');
            const result = await api('PUT', '/api/settings/server', {name: qs('[name="name"]', dialog).value.trim()});
            if (!result.ok) {
              qs('.form-error', dialog).textContent = errorMessage(result);
              return;
            }
            flash(messages.saved);
            location.reload();
          },
        });
        qs('#dialog-content input').focus();
      });
    }
    qsa('[data-action="edit-domain"]').forEach(button => {
      button.addEventListener('click', () => {
        const values = {name: button.dataset.name, description: button.dataset.description};
        const dialog = nameDialog('#domain-form', messages.domain_edit_title, values, async () => {
          const value = name => qs('[name="' + name + '"]', dialog).value.trim();
          const result = await api('PATCH', '/api/domains/' + path(button.dataset.domain), {name: value('name'), description: value('description')});
          if (!result.ok) {
            qs('.form-error', dialog).textContent = errorMessage(result);
            return;
          }
          flash(messages.saved);
          location.reload();
        });
      });
    });
    qsa('[data-action="delete-domain"]').forEach(button => {
      button.addEventListener('click', () => {
        confirmDialog(fill(messages.domain_delete_title, {name: button.dataset.name}), messages.domain_delete_body, messages.domain_delete_action, async () => {
          const result = await api('DELETE', '/api/domains/' + path(button.dataset.domain));
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    });
    // 領域的順序（三段分工）：場景管理的領域選單照這個順序
    bindOrder(qs('#domain-order'), 'move-domain', 'domain', '/api/domains/order');
  }

  // ---------------------------------------------------------------- 專案管理（專案空間）

  function bindProjects() {
    const create = qs('[data-action="new-project"]');
    if (create) {
      create.addEventListener('click', () => {
        const dialog = nameDialog('#project-form', messages.project_create_title, null, async () => {
          const value = name => qs('[name="' + name + '"]', dialog).value.trim();
          const result = await api('POST', '/api/projects', {id: value('id'), name: value('name'), description: value('description') || null});
          if (!result.ok) {
            qs('.form-error', dialog).textContent = errorMessage(result);
            return;
          }
          location.href = '/projects/' + path(result.data.id);
        });
      });
    }
    qsa('[data-action="edit-project"]').forEach(button => {
      button.addEventListener('click', () => {
        const values = {name: button.dataset.name, description: button.dataset.description};
        const dialog = nameDialog('#project-form', messages.project_edit_title, values, async () => {
          const value = name => qs('[name="' + name + '"]', dialog).value.trim();
          const result = await api('PATCH', '/api/projects/' + path(button.dataset.project), {name: value('name'), description: value('description')});
          if (!result.ok) {
            qs('.form-error', dialog).textContent = errorMessage(result);
            return;
          }
          flash(messages.saved);
          location.reload();
        });
      });
    });
    qsa('[data-action="delete-project"]').forEach(button => {
      button.addEventListener('click', () => {
        confirmDialog(fill(messages.project_delete_title, {name: button.dataset.name}), messages.project_delete_body, messages.project_delete_action, async () => {
          const result = await api('DELETE', '/api/projects/' + path(button.dataset.project));
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    });
    // 專案的順序：專案空間的選單與 /workspace 轉到的第一個專案照這個順序
    bindOrder(qs('#project-order'), 'move-project', 'project', '/api/projects/order');
  }

  // ---------------------------------------------------------------- 資料來源與同步（M11 PR 3）

  // 認證方式切換時只顯示那一種要填的欄位
  function showAuth(root) {
    const select = qs('select[name="auth"]', root);
    if (!select) return;
    const update = () => qsa('[data-auth-section]', root).forEach(section => {
      section.hidden = section.dataset.authSection !== select.value;
    });
    select.addEventListener('change', update);
    update();
  }

  // 錯誤訊息加上衝突的檔案或擋下推送的原因
  function syncError(result) {
    const lines = [errorMessage(result)];
    const error = result.data && result.data.error;
    if (error && Array.isArray(error.conflicts)) lines.push(...error.conflicts);
    if (error && Array.isArray(error.problems)) {
      lines.push(...error.problems.map(item => (typeof item === 'string' ? item : (item && item.message) || '')));
    }
    return lines.filter(Boolean).join('\n');
  }

  function sourceBody(root) {
    const value = name => {
      const field = qs('[name="' + name + '"]', root);
      return field ? field.value.trim() : '';
    };
    const autoPull = qs('[name="autoPull"]', root);
    return {
      url: value('url'), directory: value('directory'), branch: value('branch') || null,
      auth: value('auth') || 'none', username: value('username') || null, token: value('token') || null,
      privateKey: value('privateKey') || null, committerName: value('committerName') || null,
      committerEmail: value('committerEmail') || null, autoPull: autoPull ? autoPull.checked : true,
    };
  }

  function fillList(root, items) {
    qs('[data-list]', root).innerHTML = items.map(item => '<li>' + esc(item) + '</li>').join('');
    root.hidden = items.length === 0;
  }

  function bindSync() {
    const root = qs('#sync');
    if (!root) return;
    const base = '/api/domains/' + path(root.dataset.domain);
    const form = qs('form[data-action="sync-save"]');
    if (form) {
      showAuth(form);
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const button = qs('button[type="submit"]', form);
        busy(button, true);
        const result = await api('PUT', base + '/source', sourceBody(form));
        busy(button, false);
        if (!result.ok) {
          qs('.form-error', form).textContent = errorMessage(result);
          return;
        }
        flash(messages.saved);
        location.reload();
      });
    }
    // 測試連線與拉取：結果（含衝突、錯誤）記在同步狀態，重新整理就看得到
    [['sync-test', '/sync/test'], ['sync-pull', '/sync/pull']].forEach(([action, url]) => {
      const button = qs('[data-action="' + action + '"]');
      if (!button) return;
      button.addEventListener('click', async () => {
        busy(button, true);
        const result = await api('POST', base + url);
        if (!result.ok) {
          busy(button, false);
          if (result.status === 409 || result.status === 502) {
            flash(syncError(result));
            location.reload();
            return;
          }
          return toast(syncError(result));
        }
        flash(action === 'sync-test' ? result.data.message : messages.sync_pulled);
        location.reload();
      });
    });
    const keyButton = qs('[data-action="sync-key"]');
    if (keyButton) {
      keyButton.addEventListener('click', async () => {
        busy(keyButton, true);
        const result = await api('POST', base + '/source/key');
        busy(keyButton, false);
        if (!result.ok) return toast(errorMessage(result));
        const holder = qs('#sync-public-key');
        const pre = document.createElement('pre');
        pre.className = 'source';
        pre.id = 'sync-public-key';
        pre.textContent = result.data.publicKey;
        holder.replaceWith(pre);
        toast(messages.sync_key_ready);
      });
    }
    const disconnect = qs('[data-action="sync-disconnect"]');
    if (disconnect) {
      disconnect.addEventListener('click', () => {
        confirmDialog(messages.sync_disconnect_title, messages.sync_disconnect_body, messages.sync_disconnect_action, async () => {
          const result = await api('DELETE', base + '/source');
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    }
    qsa('[data-action="sync-resolve"]').forEach(button => {
      button.addEventListener('click', () => {
        const choice = button.dataset.resolve;
        const run = async () => {
          busy(button, true);
          const result = await api('POST', base + '/sync/resolve', {action: choice});
          if ($('#dialog').open) $('#dialog').close();
          busy(button, false);
          if (!result.ok) return toast(syncError(result));
          if (choice === 'branch' && result.data.pushedBranch) flash(fill(messages.sync_branch_pushed, {branch: result.data.pushedBranch}));
          location.reload();
        };
        if (choice === 'cancel') return run();
        const title = choice === 'branch' ? messages.sync_resolve_branch_title : messages.sync_resolve_remote_title;
        const body = choice === 'branch' ? messages.sync_resolve_branch_body : messages.sync_resolve_remote_body;
        confirmDialog(title, body, messages.sync_resolve_action, run);
      });
    });
    const push = qs('[data-action="sync-push"]');
    if (push) {
      push.addEventListener('click', async () => {
        busy(push, true);
        const preview = await api('GET', base + '/sync/preview');
        busy(push, false);
        if (!preview.ok) return toast(errorMessage(preview));
        const data = preview.data;
        const blocked = data.blockers.length > 0;
        modal(messages.sync_push_title, qs('#sync-push-form').innerHTML, blocked ? undefined : {
          label: messages.sync_push_action,
          run: async () => {
            const dialog = qs('#dialog-content');
            const action = $('#dialog-action');
            action.disabled = true;
            const result = await api('POST', base + '/sync/push', {message: qs('[name="message"]', dialog).value.trim() || null});
            action.disabled = false;
            if (!result.ok) {
              if (result.status === 409) {
                $('#dialog').close();
                flash(syncError(result));
                location.reload();
                return;
              }
              qs('.form-error', dialog).textContent = syncError(result);
              return;
            }
            $('#dialog').close();
            flash(messages.sync_pushed);
            location.reload();
          },
        });
        const dialog = qs('#dialog-content');
        fillList(qs('[data-push-blockers]', dialog), data.blockers);
        fillList(qs('[data-push-warnings]', dialog), data.warnings);
        const changes = qs('[data-push-changes]', dialog);
        qs('[data-summary]', changes).textContent = fill(messages.sync_changes, {count: data.changes.length});
        fillList(changes, data.changes.map(change => (messages['sync_' + change.action] || change.action) + ' ' + change.path));
        qs('[data-push-empty]', dialog).hidden = data.changes.length > 0;
        qs('[name="message"]', dialog).value = data.message;
      });
    }
  }

  // ---------------------------------------------------------------- 編輯版本

  function watchEditor(form) {
    const signature = () => JSON.stringify(qsa('textarea, input', form).map(field => [field.name, field.value]));
    let saved = signature();
    window.addEventListener('beforeunload', event => {
      if (signature() !== saved) { event.preventDefault(); event.returnValue = ''; }
    });
    return () => { saved = signature(); };
  }

  function savedRevision(form, number) {
    form.dataset.base = number;
    let notice = qs('#editor-saved');
    if (!notice) { notice = document.createElement('div'); notice.id = 'editor-saved'; notice.className = 'notice contract-next'; notice.setAttribute('role', 'status'); form.prepend(notice); }
    notice.innerHTML = '<span>' + esc(fill(messages.contract_saved_next, {number})) + '</span><a class="button" href="/scenes/' + path(form.dataset.scene) + '/run?purpose=validation&revision=' + number + '">' + esc(messages.validate_next) + '</a>';
    const description = qs('#description');
    if (description) description.textContent = fill(messages.editor_revision, {number});
    const revision = qs('.section-tabs > .muted');
    if (revision) revision.textContent = 'v' + number;
    const url = new URL(location.href); url.searchParams.delete('revision'); history.replaceState(null, '', url);
    toast(messages.saved + ' v' + number);
  }

  function bindEditor() {
    const form = qs('#revision-form');
    if (!form) return;
    const markSaved = watchEditor(form);
    const tabList = qs('#file-tabs', form);
    const select = name => {
      qsa('[data-file-tab]', form).forEach(other => {
        const active = other.dataset.fileTab === name;
        other.classList.toggle('active', active);
        other.setAttribute('aria-selected', String(active));
      });
      qsa('[data-file]', form).forEach(section => { section.hidden = section.dataset.file !== name; });
    };
    tabList?.addEventListener('click', event => {
      const tab = event.target.closest('[data-file-tab]');
      if (tab) select(tab.dataset.fileTab);
    });
    // 插入流程範本（M7.1）：插在游標所在的那一行之前，選單回到「選擇」
    qsa('[data-action="insert-snippet"]', form).forEach(menu => {
      menu.addEventListener('change', () => {
        const option = menu.selectedOptions[0];
        const area = qs('textarea', menu.closest('[data-file]'));
        if (!option || !option.dataset.snippet || !area) return;
        const text = option.dataset.snippet;
        const start = area.value.lastIndexOf('\n', Math.max(0, area.selectionStart - 1)) + 1;
        const at = area.selectionStart === 0 ? 0 : start;
        area.setRangeText(text, at, at, 'end');
        area.focus();
        area.dispatchEvent(new Event('input', {bubbles: true}));
        menu.value = '';
      });
    });
    // Python 節點（ADR 0020）：新增 script.files 列的檔案、移除不用的檔案；存檔時一起校驗
    const newName = form.elements.namedItem('new-file');
    qs('[data-action="add-file"]', form)?.addEventListener('click', () => {
      const name = newName.value.trim();
      if (!/^[A-Za-z0-9_][A-Za-z0-9_.-]*(\/[A-Za-z0-9_][A-Za-z0-9_.-]*)*$/.test(name) || name.startsWith('files/')) {
        return toast(messages.file_name_invalid);
      }
      if (!qs('[data-file="' + CSS.escape(name) + '"]', form)) {
        const section = qs('#file-template').content.firstElementChild.cloneNode(true);
        section.dataset.file = name;
        qs('h2', section).textContent = name;
        const area = qs('textarea', section);
        area.name = name;
        area.setAttribute('aria-label', name);
        qs('#file-template').before(section);
        const tab = document.createElement('button');
        tab.type = 'button'; tab.setAttribute('role', 'tab'); tab.dataset.fileTab = name; tab.textContent = name;
        tabList.append(tab);
      }
      newName.value = '';
      select(name);
      form.dispatchEvent(new Event('input', {bubbles: true}));
    });
    form.addEventListener('click', event => {
      const button = event.target.closest('[data-action="remove-file"]');
      if (!button) return;
      const section = button.closest('[data-file]');
      const name = section.dataset.file;
      section.remove();
      qs('[data-file-tab="' + CSS.escape(name) + '"]', form)?.remove();
      select('scenario.yaml');
      form.dispatchEvent(new Event('input', {bubbles: true}));
    });
    // 從卡片的「斷言腳本」等連結進來：跳到 YAML 裡對應的段落
    const focus = form.dataset.focus;
    const area = qs('section:not([hidden]) textarea.code-editor', form);
    if (focus && area) {
      const match = new RegExp('^' + focus + ':', 'm').exec(area.value);
      if (match) {
        area.focus();
        area.setSelectionRange(match.index, match.index + focus.length);
        const lines = area.value.slice(0, match.index).split('\n').length - 1;
        area.scrollTop = Math.max(0, lines - 2) * parseFloat(getComputedStyle(area).lineHeight || '20');
        area.closest('section').scrollIntoView({block: 'start'});
      }
    }
    // 從運行回看的「在場景中開啟（第 N 行）」進來：選取那一行（M12）
    const line = Number(form.dataset.line);
    if (line && area) {
      selectLine(area, line);
      area.closest('section').scrollIntoView({block: 'start'});
    }
    const save = qs('[data-action="save-revision"]');
    form.addEventListener('submit', event => event.preventDefault());
    save.addEventListener('click', async () => {
      const files = {};
      qsa('textarea.code-editor', form).forEach(area => { files[area.name] = area.value; });
      const note = form.elements.namedItem('note').value.trim() || null;
      save.disabled = true; form.inert = true;
      const result = await api('POST', '/api/scenes/' + path(form.dataset.scene) + '/revisions', {
        baseRevision: Number(form.dataset.base), files, note,
      });
      save.disabled = false; form.inert = false;
      if (result.ok) {
        qs('#issues').hidden = true;
        markSaved(); savedRevision(form, result.data.number);
        return;
      }
      const error = result.data && result.data.error;
      if (result.status === 409 && error && error.code === 'stale_base') return toast(messages.stale_base);
      const issues = error && Array.isArray(error.issues) ? error.issues : [];
      const lines = issues.map(issue => (issue.line ? 'L' + issue.line + ':' + issue.column + '  ' : '') + issue.text);
      listItems(qs('#issue-list'), lines.length ? lines : [errorMessage(result)]);
    });
  }

  // ---------------------------------------------------------------- 執行表單

  // ---------------------------------------------------------------- 執行位置（M9a）

  function chosenTarget(root) {
    const checked = qs('[name="target"]:checked', root);
    return checked ? checked.value : null;
  }

  // 場景網址指向本機（127.0.0.1、localhost、::1；測試網站的 8765 除外）：
  // 遠端 worker 上那指的是 worker 自己，交給它執行很可能連不到
  const TESTSITE_PORT = '8765';
  function pointsToThisComputer(value) {
    let url;
    try {
      url = new URL(value);
    } catch {
      return false;
    }
    const host = url.hostname.replace(/^\[|\]$/g, '');
    const local = host === 'localhost' || host === '::1' || /^127\./.test(host);
    return local && url.port !== TESTSITE_PORT;
  }

  // 換執行位置時，有頭模式能不能選跟著那個位置（本機看這台電腦，遠端看 worker）
  function bindTargetChoice(root) {
    const choice = qs('[data-target-choice]', root);
    if (!choice) return;
    const display = JSON.parse(choice.dataset.display || '{}');
    const baseUrl = qs('[name="baseUrl"]', root);
    const warning = qs('[data-local-url-warning]', root);
    const update = () => {
      const target = chosenTarget(root);
      if (warning) warning.hidden = !(baseUrl && target && target !== 'local' && pointsToThisComputer(baseUrl.value));
      const headed = qs('[name="headless"][value="0"]', root);
      const headless = qs('[name="headless"][value="1"]', root);
      if (!target || !headed || !headless) return;
      const allowed = display[target] === true;
      headed.disabled = !allowed;
      if (!allowed && headed.checked) headless.checked = true;
      const hint = qs('[data-window-hint]', root);
      if (hint) hint.textContent = allowed ? hint.dataset.hint : hint.dataset.unavailable;
    };
    qsa('[name="target"]', root).forEach(input => input.addEventListener('change', update));
    if (baseUrl) baseUrl.addEventListener('input', update);
    update();
  }

  // ---------------------------------------------------------------- 檔案入參（M7c）

  // 傳一個檔案到伺服器（POST /api/files?name=檔名，本體就是檔案內容）；用 XHR 才看得到上傳進度
  function uploadFile(file, progress) {
    return new Promise(resolve => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', '/api/files?name=' + path(file.name));
      xhr.setRequestHeader('Accept', 'application/json');
      xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
      xhr.upload.addEventListener('progress', event => {
        if (event.lengthComputable && event.total) progress(event.loaded / event.total);
      });
      xhr.addEventListener('load', () => {
        let data = null;
        try { data = JSON.parse(xhr.responseText); } catch { data = null; }
        resolve({ok: xhr.status >= 200 && xhr.status < 300, status: xhr.status, data});
      });
      xhr.addEventListener('error', () => resolve({ok: false, status: 0, data: null}));
      xhr.send(file);
    });
  }

  const formatSize = size => {
    for (const [unit, base] of [['GB', 1024 ** 3], ['MB', 1024 ** 2], ['KB', 1024]]) {
      if (size >= base) return (size / base).toFixed(1).replace(/\.0$/, '') + ' ' + unit;
    }
    return size + ' B';
  };

  // 執行、驗證、調試表單的檔案入參：選檔上傳或選場景附件，值寫進入參 JSON。
  // 入參 JSON 仍是送出時唯一的來源；手改 JSON 時，這裡顯示的目前值跟著更新。
  // 回傳 pending()：還有檔案在上傳時，送出前要先擋下。
  function bindFileInputs(form) {
    const panel = qs('[data-file-inputs]', form);
    const textarea = form.elements.namedItem('inputs');
    if (!panel || !textarea) return {pending: () => false};
    const limit = Number(panel.dataset.limit) || 0;
    let uploading = 0;
    const read = () => {
      try {
        const value = JSON.parse(textarea.value.trim() || '{}');
        return value && typeof value === 'object' && !Array.isArray(value) ? value : null;
      } catch {
        return null;
      }
    };
    const write = inputs => {
      textarea.value = JSON.stringify(inputs, null, 2);
      render();
    };
    const listOf = value => (value === undefined || value === null || value === '' ? [] : Array.isArray(value) ? value : [value]);
    // 改一個入參的值；JSON 寫錯時不動，提示先修正
    const change = (box, update) => {
      const inputs = read();
      if (inputs === null) return toast(messages.json_invalid);
      const name = box.dataset.fileInput;
      const next = update(listOf(inputs[name]), name in inputs);
      if (next === undefined) delete inputs[name];
      else inputs[name] = box.dataset.multiple ? next : (next.length ? next[next.length - 1] : '');
      write(inputs);
    };
    const attachmentSize = (box, value) => {
      const option = qsa('[data-file-attachment] option', box).find(item => item.value === value);
      return option && option.dataset.size ? Number(option.dataset.size) : null;
    };
    const describe = (box, item) => {
      if (typeof item === 'string') {
        return {kind: messages.file_attachment, label: item.replace(/^files\//, ''), size: attachmentSize(box, item)};
      }
      if (item && typeof item === 'object') {
        if (typeof item.file === 'string') {
          return {kind: messages.file_uploaded, label: item.name || item.file, size: item.size, href: '/api/files/' + path(item.file) + '/content'};
        }
        if (typeof item.attachment === 'string') {
          const label = item.name ? item.name + ' ← ' + item.attachment.replace(/^files\//, '') : item.attachment.replace(/^files\//, '');
          return {kind: messages.file_attachment, label, size: attachmentSize(box, item.attachment)};
        }
        if (typeof item.path === 'string') return {kind: messages.file_path, label: item.name ? item.name + ' ← ' + item.path : item.path};
      }
      return {kind: messages.file_unknown, label: JSON.stringify(item)};
    };
    const render = () => {
      const inputs = read();
      qsa('[data-file-input]', panel).forEach(box => {
        const list = qs('[data-file-value]', box);
        list.textContent = '';
        const note = text => {
          const item = document.createElement('li');
          item.className = 'muted';
          item.textContent = text;
          list.append(item);
        };
        if (inputs === null) return note(messages.json_invalid);
        const name = box.dataset.fileInput;
        const values = listOf(inputs[name]);
        if (!values.length) return note(name in inputs ? messages.file_none : messages.file_default);
        values.forEach((value, index) => {
          const info = describe(box, value);
          const item = document.createElement('li');
          item.className = 'file-chip';
          const kind = document.createElement('span');
          kind.className = 'tag';
          kind.textContent = info.kind;
          const label = document.createElement(info.href ? 'a' : 'span');
          label.textContent = info.label;
          if (info.href) {
            label.href = info.href;
            label.target = '_blank';
            label.rel = 'noopener';
          }
          item.append(kind, label);
          if (typeof info.size === 'number') {
            const size = document.createElement('span');
            size.className = 'muted';
            size.textContent = formatSize(info.size);
            item.append(size);
          }
          const remove = document.createElement('button');
          remove.type = 'button';
          remove.className = 'icon-btn';
          remove.title = messages.file_remove;
          remove.setAttribute('aria-label', messages.file_remove + ' ' + info.label);
          remove.textContent = '✕';
          remove.addEventListener('click', () => change(box, items => items.filter((_, at) => at !== index)));
          item.append(remove);
          list.append(item);
        });
      });
    };
    qsa('[data-file-input]', panel).forEach(box => {
      const picker = qs('[data-file-pick]', box);
      const progress = qs('.file-progress', box);
      const max = Number(box.dataset.max) || 0;
      picker.addEventListener('change', async () => {
        const files = [...picker.files];
        picker.value = '';
        if (!files.length) return;
        const tooLarge = files.find(file => (limit && file.size > limit) || (max && file.size > max));
        if (tooLarge) {
          const cap = max && (!limit || max < limit) ? max : limit;
          return toast(fill(messages.file_too_large, {name: tooLarge.name, size: formatSize(tooLarge.size), limit: formatSize(cap)}));
        }
        uploading += 1;
        progress.hidden = false;
        progress.value = 0;
        const total = files.reduce((sum, file) => sum + file.size, 0) || 1;
        let done = 0;
        const added = [];
        try {
          for (const file of files) {
            const result = await uploadFile(file, part => { progress.value = (done + part * file.size) / total; });
            if (!result.ok) {
              toast(fill(messages.file_upload_failed, {name: file.name, error: errorMessage(result)}));
              break;
            }
            done += file.size;
            const {file: id, name, size, sha256} = result.data;
            added.push({file: id, name, size, sha256});
          }
        } finally {
          uploading -= 1;
          progress.hidden = true;
        }
        if (added.length) change(box, items => (box.dataset.multiple ? [...items, ...added] : added));
      });
      const attachment = qs('[data-file-attachment]', box);
      if (attachment) {
        attachment.addEventListener('change', () => {
          const value = attachment.value;
          attachment.value = '';
          if (value) change(box, items => (box.dataset.multiple ? [...items, value] : [value]));
        });
      }
      const reset = qs('[data-file-clear]', box);
      // 有預設值的入參：拿掉這個鍵就用預設值；沒有預設值的：清成空的，送出時提示要選
      reset.addEventListener('click', () => change(box, () => (box.dataset.default ? undefined : [])));
    });
    textarea.addEventListener('input', render);
    render();
    return {pending: () => uploading > 0};
  }

  // 場景詳情頁的附件區（M7c）：加上、換掉、刪除附件都存成新版本，完成後重新載入（有沒存的編輯時瀏覽器會先問）。
  // 附件區會被 refreshSceneSummary 換掉（基準版本跟著更新），所以事件掛在 document 上。
  const ATTACHMENT_NAME = /^[A-Za-z0-9_][A-Za-z0-9_.-]{0,99}$/;

  function suggestAttachmentName(name) {
    const dot = name.lastIndexOf('.');
    const extension = dot > 0 && /^\.[A-Za-z0-9]{1,10}$/.test(name.slice(dot)) ? name.slice(dot).toLowerCase() : '';
    const stem = (dot > 0 ? name.slice(0, dot) : name).normalize('NFKD').replace(/[^A-Za-z0-9_.-]+/g, '-').replace(/^[-.]+|[-.]+$/g, '').slice(0, 80);
    return (stem || 'file') + extension;
  }

  function bindAttachments() {
    if (!qs('#attachments')) return;
    const saveAttachment = async (file, name) => {
      const panel = qs('#attachments');
      const url = '/api/scenes/' + path(panel.dataset.scene) + '/attachments/' + path(name) + '?base=' + path(panel.dataset.base);
      let response;
      try {
        response = await fetch(url, {method: 'PUT', headers: {Accept: 'application/json', 'Content-Type': 'application/octet-stream'}, body: file});
      } catch {
        return toast(messages.network_error);
      }
      let data = null;
      try { data = await response.json(); } catch { data = null; }
      const result = {ok: response.ok, status: response.status, data};
      if (!result.ok) return toast(errorMessage(result));
      flash(fill(messages.attachment_saved, {name, number: data.number}));
      location.reload();
    };
    document.addEventListener('change', event => {
      const picker = event.target.closest('[data-attachment-pick]');
      if (!picker) return;
      const file = picker.files[0];
      picker.value = '';
      if (!file) return;
      const limit = Number(qs('#attachments').dataset.limit) || 0;
      if (limit && file.size > limit) {
        return toast(fill(messages.attachment_too_large, {name: file.name, size: formatSize(file.size), limit: formatSize(limit)}));
      }
      if (ATTACHMENT_NAME.test(file.name)) return saveAttachment(file, file.name);
      // 附件的檔名只能用英文（跨平台、放進 Git 都不會出問題）；網頁要看到原本的檔名時，在入參的預設值寫 name
      modal(messages.attachment_rename_title,
        '<p class="hint">' + esc(fill(messages.attachment_rename_body, {name: file.name})) + '</p>'
        + '<label class="field">' + esc(messages.attachment_rename_label)
        + '<input id="attachment-name" class="mono" maxlength="100" value="' + esc(suggestAttachmentName(file.name)) + '"></label>',
        {label: messages.attachment_save, run: () => {
          const name = qs('#attachment-name').value.trim();
          if (!ATTACHMENT_NAME.test(name)) return toast(messages.attachment_name_invalid);
          $('#dialog').close();
          saveAttachment(file, name);
        }});
    });
    document.addEventListener('click', event => {
      const button = event.target.closest('[data-action="delete-attachment"]');
      if (!button) return;
      const name = button.dataset.name;
      confirmDialog(messages.attachment_delete_title, fill(messages.attachment_delete_body, {name}), messages.attachment_delete_action, async () => {
        const panel = qs('#attachments');
        const result = await api('DELETE', '/api/scenes/' + path(panel.dataset.scene) + '/attachments/' + path(name) + '?base=' + path(panel.dataset.base));
        $('#dialog').close();
        if (!result.ok) return toast(errorMessage(result));
        flash(fill(messages.attachment_deleted, {name, number: result.data.number}));
        location.reload();
      });
    });
  }

  function bindRunForm() {
    const form = qs('#run-form');
    if (!form) return;
    bindTargetChoice(form);
    const files = bindFileInputs(form);
    const key = newKey();
    const button = qs('[data-action="submit-run"]', form);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (files.pending()) return toast(messages.file_uploading);
      const field = name => form.elements.namedItem(name);
      let inputs;
      try {
        inputs = JSON.parse(field('inputs').value.trim() || '{}');
      } catch {
        inputs = null;
      }
      if (inputs === null || typeof inputs !== 'object' || Array.isArray(inputs)) {
        return listItems(qs('#problem-list'), [messages.json_invalid]);
      }
      const scene = path(form.dataset.scene);
      const url = form.dataset.purpose === 'validation'
        ? '/api/scenes/' + scene + '/revisions/' + path(form.dataset.revision) + '/validate'
        : '/api/scenes/' + scene + '/runs';
      button.disabled = true;
      const result = await api('POST', url, {
        inputs,
        engine: field('engine').value || null,
        baseUrl: field('baseUrl').value.trim() || null,
        headless: field('headless').value === '1',
        target: chosenTarget(form),
        idempotencyKey: key,
      });
      if (result.ok) {
        location.href = '/runs/' + path(result.data.id);
        return;
      }
      button.disabled = false;
      const error = result.data && result.data.error;
      const problems = error && Array.isArray(error.problems) ? error.problems.map(item => item.message) : [];
      listItems(qs('#problem-list'), problems.length ? problems : [errorMessage(result)]);
    });
  }

  // ---------------------------------------------------------------- 批次執行（M7.3）

  // 檔案 → base64（分段轉，避免大檔超過參數上限）
  async function fileBase64(file) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    for (let start = 0; start < bytes.length; start += 0x8000) {
      binary += String.fromCharCode.apply(null, bytes.subarray(start, start + 0x8000));
    }
    return btoa(binary);
  }

  // 批次的選項（新的批次表單與還沒開始的批次頁共用）
  function batchOptions(root) {
    const field = name => qs('[name="' + name + '"]', root);
    const failure = qs('[name="onFailure"]:checked', root);
    const headless = qs('[name="headless"]:checked', root);
    return {
      onFailure: failure ? failure.value : 'continue',
      concurrency: Number(field('concurrency').value) || 1,
      engine: field('engine').value || null,
      baseUrl: field('baseUrl').value.trim() || null,
      headless: headless ? headless.value === '1' : null,
      target: chosenTarget(root),
    };
  }

  function bindBatchForm() {
    const form = qs('#batch-form');
    if (!form) return;
    bindTargetChoice(form);
    const key = newKey();
    const button = qs('[data-action="create-batch"]', form);
    const fileInput = qs('[name="file"]', form);
    const sheetField = qs('#sheet-field', form);
    const sheetSelect = qs('[name="sheet"]', form);
    // Excel 有好幾個工作表時讓使用者選（M7 收尾）；只有一個或不是 Excel 時不顯示
    fileInput.addEventListener('change', async () => {
      sheetSelect.replaceChildren();
      sheetField.hidden = true;
      const file = fileInput.files[0];
      if (!file || !/\.xls[xm]$/i.test(file.name)) return;
      const result = await api('POST', '/api/batch-sheets', {fileName: file.name, fileContent: await fileBase64(file)});
      if (!result.ok) {
        listItems(qs('#problem-list'), [errorMessage(result)]);
        return;
      }
      const sheets = result.data.sheets || [];
      for (const name of sheets) sheetSelect.append(new Option(name, name));
      sheetField.hidden = sheets.length < 2;
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const body = {...batchOptions(form), idempotencyKey: key};
      const file = fileInput.files[0];
      button.disabled = true;
      if (file) {
        body.fileName = file.name;
        body.fileContent = await fileBase64(file);
        if (!sheetField.hidden && sheetSelect.value) body.sheet = sheetSelect.value;
      } else {
        body.text = qs('[name="text"]', form).value;
      }
      // 組合場景的批次（M7 收尾）建在組合場景底下
      const url = form.dataset.workflow
        ? '/api/workflows/' + path(form.dataset.workflow) + '/batches'
        : '/api/scenes/' + path(form.dataset.scene) + '/batches';
      const result = await api('POST', url, body);
      if (result.ok) {
        location.href = '/batches/' + path(result.data.id);
        return;
      }
      button.disabled = false;
      listItems(qs('#problem-list'), [errorMessage(result)]);
    });
  }

  // ---- 帳號（M8，ADR 0025）

  // 領域頁的成員：加入、改角色、移除（領域管理員）
  function bindMembers() {
    const panel = qs('#members');
    if (!panel) return;
    const domain = panel.dataset.domain;
    const base = '/api/domains/' + path(domain) + '/members/';
    const add = qs('#member-add', panel);
    if (add) {
      add.addEventListener('submit', async event => {
        event.preventDefault();
        const error = qs('.form-error', add);
        error.textContent = '';
        const name = add.elements.username.value.trim().toLowerCase();
        const result = await api('PUT', base + path(name), {role: add.elements.role.value});
        if (!result.ok) {
          error.textContent = errorMessage(result);
          return;
        }
        flash(messages.saved);
        location.reload();
      });
    }
    panel.addEventListener('change', async event => {
      const select = event.target.closest('[data-action="member-role"]');
      if (!select) return;
      const row = select.closest('tr');
      const result = await api('PUT', base + path(row.dataset.username), {role: select.value});
      if (!result.ok) {
        flash(errorMessage(result));
        location.reload();
        return;
      }
      flash(messages.saved);
    });
    panel.addEventListener('click', async event => {
      const button = event.target.closest('[data-action="member-remove"]');
      if (!button) return;
      const row = button.closest('tr');
      button.disabled = true;
      const result = await api('DELETE', base + path(row.dataset.user));
      if (!result.ok) {
        button.disabled = false;
        return;
      }
      location.reload();
    });
  }

  // 自己改密碼
  function bindPasswordForm() {
    const form = qs('#password-form');
    if (!form) return;
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const error = qs('.form-error', form);
      error.textContent = '';
      if (form.elements.password.value !== form.elements.again.value) {
        error.textContent = error.dataset.mismatch;
        return;
      }
      const result = await api('POST', '/api/me/password', {current: form.elements.current.value, password: form.elements.password.value});
      if (!result.ok) {
        error.textContent = errorMessage(result);
        return;
      }
      form.reset();
      flash(messages.saved);
      location.reload();
    });
  }

  // 帳號頁（系統管理員）：新增、系統管理員、停用、重設密碼
  function bindUsers() {
    const create = qs('#user-create');
    if (!create) return;
    create.addEventListener('submit', async event => {
      event.preventDefault();
      const error = qs('.form-error', create);
      error.textContent = '';
      const result = await api('POST', '/api/users', {
        username: create.elements.username.value.trim().toLowerCase(),
        displayName: create.elements.displayName.value,
        password: create.elements.password.value,
        systemAdmin: create.elements.systemAdmin.checked,
      });
      if (!result.ok) {
        error.textContent = errorMessage(result);
        return;
      }
      flash(messages.saved);
      location.reload();
    });
    const list = qs('#user-list');
    const reset = qs('#user-password');
    list.addEventListener('click', async event => {
      const button = event.target.closest('[data-action^="user-"]');
      if (!button || button.closest('form')) return;
      const row = button.closest('tr');
      const id = row.dataset.user;
      if (button.dataset.action === 'user-password') {
        reset.hidden = false;
        reset.dataset.user = id;
        qs('#user-password-label').textContent = row.querySelector('.mono').textContent;
        reset.elements.password.focus();
        return;
      }
      const field = button.dataset.action === 'user-admin' ? 'systemAdmin' : 'disabled';
      button.disabled = true;
      const result = await api('PATCH', '/api/users/' + path(id), {[field]: button.dataset.value === 'true'});
      if (!result.ok) {
        button.disabled = false;
        const error = qs('.form-error', reset);
        reset.hidden = false;
        error.textContent = errorMessage(result);
        return;
      }
      location.reload();
    });
    reset.addEventListener('submit', async event => {
      event.preventDefault();
      const error = qs('.form-error', reset);
      error.textContent = '';
      const result = await api('POST', '/api/users/' + path(reset.dataset.user) + '/password', {password: reset.elements.password.value});
      if (!result.ok) {
        error.textContent = errorMessage(result);
        return;
      }
      reset.reset();
      reset.hidden = true;
      flash(messages.saved);
    });
  }

  // 所有批次共用的上限（M7 收尾，批次清單上面）
  function bindBatchShared() {
    const form = qs('#batch-shared');
    if (!form) return;
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const error = qs('.form-error', form);
      error.textContent = '';
      const result = await api('PUT', '/api/settings/batches', {sharedLimit: Number(form.elements.sharedLimit.value)});
      if (!result.ok) {
        error.textContent = errorMessage(result);
        return;
      }
      flash(messages.saved);
      location.reload();
    });
  }

  function bindBatch() {
    const root = qs('#batch');
    if (!root) return;
    const url = '/api/batches/' + path(root.dataset.batch);
    const settings = qs('#batch-settings');
    if (settings) bindTargetChoice(settings);
    const action = name => qs('[data-action="' + name + '"]');

    // 還沒開始：欄位對應與選項存回去（開始前也先存一次）
    async function save() {
      if (!settings) return true;
      const mapping = {};
      qsa('[data-mapping]', settings).forEach(select => {
        mapping[select.dataset.mapping] = select.value || null;
      });
      const result = await api('PATCH', url, {...batchOptions(settings), mapping});
      if (!result.ok) toast(errorMessage(result));
      return result.ok;
    }
    const saveButton = action('save-batch');
    if (saveButton) {
      saveButton.addEventListener('click', async () => {
        if (!(await save())) return;
        flash(messages.batch_saved);
        location.reload();
      });
    }
    const start = action('start-batch');
    if (start) {
      start.addEventListener('click', async () => {
        start.disabled = true;
        if (!(await save())) { start.disabled = false; return; }
        const result = await api('POST', url + '/start');
        if (!result.ok) { start.disabled = false; return toast(errorMessage(result)); }
        flash(messages.batch_started);
        location.reload();
      });
    }
    const remove = action('delete-batch');
    if (remove) {
      remove.addEventListener('click', () => {
        confirmDialog(messages.batch_delete_title, messages.batch_delete_body, messages.batch_delete_action, async () => {
          const result = await api('DELETE', url);
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.href = '/batches';
        });
      });
    }
    const stop = action('stop-batch');
    if (stop) {
      stop.addEventListener('click', () => {
        confirmDialog(messages.batch_stop_title, messages.batch_stop_body, messages.batch_stop_action, async () => {
          const result = await api('POST', url + '/stop');
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    }
    // 重跑沒有通過的列：改過的儲存格一起送
    const rerun = action('rerun-batch');
    if (rerun) {
      rerun.addEventListener('click', async () => {
        const cells = {};
        qsa('[data-cell]').forEach(input => {
          if (input.value === input.defaultValue) return;
          const row = input.dataset.row;
          cells[row] = cells[row] || {};
          cells[row][input.dataset.column] = input.value;
        });
        rerun.disabled = true;
        const result = await api('POST', url + '/rerun', {cells});
        if (!result.ok) { rerun.disabled = false; return toast(errorMessage(result)); }
        flash(messages.batch_rerun_started);
        location.reload();
      });
    }
    // 執行中：每 3 秒看一次，狀態或各狀態的列數變了就重新整理（簽章與頁面上的寫法相同：鍵排序、key=value 以逗號連接）
    if (!root.hasAttribute('data-poll')) return;
    const timer = setInterval(async () => {
      const result = await api('GET', url);
      if (!result.ok) return;
      const counts = result.data.counts || {};
      const signature = result.data.status + ':' + Object.keys(counts).sort().map(key => key + '=' + counts[key]).join(',');
      if (signature !== root.dataset.signature) {
        clearInterval(timer);
        location.reload();
      }
    }, 3000);
  }

  // ---------------------------------------------------------------- 執行詳情

  function bindRun() {
    const root = qs('#run');
    if (!root) return;
    const cancel = qs('[data-action="cancel-run"]');
    if (cancel) {
      cancel.addEventListener('click', () => {
        confirmDialog(messages.cancel_title, messages.cancel_body, messages.cancel_action, async () => {
          const result = await api('POST', '/api/runs/' + path(root.dataset.run) + '/cancel');
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          flash(messages.cancel_requested);
          location.reload();
        });
      });
    }
    if (!root.hasAttribute('data-poll')) return;
    const timer = setInterval(async () => {
      const result = await api('GET', '/api/runs/' + path(root.dataset.run));
      if (!result.ok) return;
      if (result.data.status !== root.dataset.status || (result.data.stage || '') !== root.dataset.stage) {
        clearInterval(timer);
        location.reload();
      }
    }, 1000);
  }

  // ---------------------------------------------------------------- 共用（M4）

  function issueLines(result) {
    const error = result.data && result.data.error;
    const issues = error && Array.isArray(error.issues) ? error.issues : [];
    const lines = issues.map(issue => (issue.line ? 'L' + issue.line + ':' + issue.column + '  ' : '') + (issue.text || issue.message || ''));
    const problems = error && Array.isArray(error.problems) ? error.problems.map(item => item.message) : [];
    return [...lines, ...problems];
  }

  function showIssues(list, result) {
    const lines = issueLines(result);
    const all = lines.length ? [errorMessage(result), ...lines] : [errorMessage(result)];
    list.innerHTML = all.map(item => '<li>' + esc(item) + '</li>').join('');
    list.hidden = false;
    list.scrollIntoView({block: 'nearest'});
  }

  // 每秒問一次，狀態變了就重新載入頁面（伺服器端渲染，不在前端重建畫面）
  function pollUntilChanged(url, current, read) {
    const timer = setInterval(async () => {
      const result = await api('GET', url);
      if (!result.ok) return;
      if (read(result.data) !== current) {
        clearInterval(timer);
        location.reload();
      }
    }, 1000);
  }

  function busy(button, running) {
    if (!button) return;
    if (running) {
      button.dataset.label = button.textContent;
      button.textContent = messages.working;
      button.disabled = true;
    } else {
      button.textContent = button.dataset.label || button.textContent;
      button.disabled = false;
    }
  }

  // ---------------------------------------------------------------- 登入與憑證

  function roleDialog(title, values, run) {
    modal(title, qs('#role-form').innerHTML, {label: messages.save, run});
    const dialog = qs('#dialog-content');
    const editing = values !== null;
    qsa('[data-new-only]', dialog).forEach(element => { element.hidden = editing; });
    if (editing) {
      Object.entries(values).forEach(([name, value]) => {
        const field = qs('[name="' + name + '"]', dialog);
        if (field) field.value = value;
      });
    }
    const first = qs(editing ? '[name="name"]' : '[name="id"]', dialog);
    if (first) first.focus();
    bindLocatorGuide(dialog);
    return dialog;
  }

  // 引導取得「已登入時看得到的元素」（2026-11-10）：使用者回報自己寫 DSL 定位器太難。
  // 點選：在操作的那台開瀏覽器視窗到表單的登入網址，登入後點一個元素，從列出的寫法選一個填入；
  // 表單關掉、頁面離開或填入之後就關掉那個視窗。自己填：選種類、填看到的內容，產生一行定位器。
  const yamlScalar = value => {
    const special = /^(?:~|null|Null|NULL|true|True|TRUE|false|False|FALSE)$/.test(value)
      || /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)(?:[eE][-+]?[0-9]+)?$/.test(value)
      || /^(?:0o[0-7]+|0x[0-9a-fA-F]+)$/.test(value);
    const plain = !special && value === value.trim() && /^[\p{L}\p{N}_/.][\p{L}\p{N}_/. ()-]*$/u.test(value);
    return plain ? value : JSON.stringify(value);
  };
  const builtLocator = (kind, value) => {
    const text = yamlScalar(value);
    if (kind === 'button' || kind === 'link') return '{ role: ' + kind + ', name: ' + text + ' }';
    return '{ ' + kind + ': ' + text + ' }';
  };
  const withoutHash = url => String(url || '').split('#')[0];

  function bindLocatorGuide(dialog) {
    const guide = qs('[data-locator-guide]', dialog);
    if (!guide) return;
    const field = qs('[name="check"]', dialog);
    const status = qs('[data-guide-status]', guide);
    const list = qs('[data-guide-candidates]', guide);
    const control = name => qs('[data-guide="' + name + '"]', guide);
    const open = ['starting', 'ready', 'picking', 'picked'];
    let pick = null, timer = null, shown = '';
    const say = text => { status.textContent = text || ''; };
    const close = () => {
      clearInterval(timer);
      timer = null;
      if (pick && open.includes(pick.status)) {
        // 頁面離開時一般的請求會被取消：keepalive 讓關閉視窗的請求送得出去
        fetch('/api/locator-picks/' + path(pick.id), {method: 'DELETE', keepalive: true}).catch(() => {});
      }
      pick = null;
    };
    const render = data => {
      pick = data;
      const state = data.status;
      control('open').hidden = open.includes(state);
      control('pick').hidden = !['ready', 'picked'].includes(state);
      control('stop').hidden = state !== 'picking';
      control('close').hidden = !open.includes(state);
      if (state === 'picked' && !data.candidates.length) say(messages.guide_none);
      else say(data.message || messages['guide_' + state] || '');
      const key = state === 'picked' ? JSON.stringify(data.candidates) : '';
      if (key !== shown) {
        shown = key;
        list.innerHTML = state === 'picked' ? data.candidates.map((item, index) => {
          const found = item.count === 1 ? messages.guide_count_one : fill(messages.guide_count_many, {count: item.count});
          const note = found + (item.visible ? '' : messages.list_separator + messages.guide_hidden);
          return '<li><code>' + esc(item.text) + '</code><span class="cell-sub">' + esc(note) + '</span>'
            + '<button type="button" class="text-btn" data-guide-use="' + index + '">' + esc(messages.guide_use) + '</button></li>';
        }).join('') : '';
        list.hidden = !list.innerHTML;
      }
      if (!open.includes(state)) { clearInterval(timer); timer = null; }
    };
    const refresh = async () => {
      if (!pick) return;
      const result = await api('GET', '/api/locator-picks/' + path(pick.id));
      if (pick && result.ok) render(result.data);
    };
    const kind = qs('[data-guide-kind]', guide);
    const value = qs('[data-guide-value]', guide);
    const kindHint = qs('[data-guide-kind-hint]', guide);
    kind.addEventListener('change', () => {
      const option = kind.selectedOptions[0];
      kindHint.textContent = option.dataset.hint;
      value.placeholder = option.dataset.placeholder;
    });
    guide.addEventListener('click', async event => {
      const use = event.target.closest('[data-guide-use]');
      if (use && pick) {
        const item = pick.candidates[Number(use.dataset.guideUse)];
        field.value = item.text;
        const checkUrl = qs('[name="checkUrl"]', dialog);
        const loginUrl = withoutHash(qs('[name="loginUrl"]', dialog).value.trim());
        const url = withoutHash(pick.url);
        const moved = !checkUrl.value.trim() && /^https?:/.test(url) && url !== loginUrl;
        if (moved) checkUrl.value = url;
        close();
        render({id: '', status: 'closed', message: moved ? messages.guide_used_url : messages.guide_used, candidates: []});
        pick = null;
        field.focus();
        return;
      }
      const button = event.target.closest('[data-guide]');
      if (!button) return;
      const action = button.dataset.guide;
      if (action === 'build') {
        const text = value.value.trim();
        if (!text) { say(messages.guide_need_value); value.focus(); return; }
        field.value = builtLocator(kind.value, text);
        say(messages.guide_used);
        field.focus();
      } else if (action === 'open') {
        const loginUrl = qs('[name="loginUrl"]', dialog).value.trim();
        if (!loginUrl) { say(messages.guide_need_url); qs('[name="loginUrl"]', dialog).focus(); return; }
        busy(button, true);
        const result = await api('POST', '/api/locator-picks', {loginUrl, engine: qs('[name="engine"]', dialog).value});
        busy(button, false);
        if (!result.ok) { say(errorMessage(result)); return; }
        render(result.data);
        clearInterval(timer);
        timer = setInterval(refresh, 800);
      } else if ((action === 'pick' || action === 'stop') && pick) {
        const result = await api('POST', '/api/locator-picks/' + path(pick.id) + '/' + action);
        if (!result.ok) { say(errorMessage(result)); return; }
        render(result.data);
      } else if (action === 'close') {
        close();
        render({id: '', status: 'closed', message: null, candidates: []});
        pick = null;
      }
    });
    $('#dialog').addEventListener('close', close, {once: true});
    window.addEventListener('pagehide', close, {once: true});
  }

  function roleBody(dialog) {
    const value = name => qs('[name="' + name + '"]', dialog).value;
    return {
      name: value('name').trim(),
      description: value('description').trim(),
      loginUrl: value('loginUrl').trim(),
      checkUrl: value('checkUrl').trim(),
      check: value('check').trim(),
      engine: value('engine'),
      autoLogin: value('autoLogin'),
      domainId: value('domainId'),
    };
  }

  function dialogError(dialog, result) {
    const list = qs('.form-issues', dialog);
    const lines = issueLines(result);
    if (list) list.innerHTML = lines.map(item => '<li>' + esc(item) + '</li>').join('');
    qs('.form-error', dialog).textContent = errorMessage(result);
  }

  function secretDialog(title, name) {
    modal(title, qs('#secret-form').innerHTML, {
      label: messages.save,
      run: async () => {
        const dialog = qs('#dialog-content');
        const key = qs('[name="name"]', dialog).value.trim();
        const value = qs('[name="value"]', dialog).value;
        const result = await api('PUT', '/api/secrets/' + path(key), {value});
        if (!result.ok) return dialogError(dialog, result);
        flash(messages.saved);
        location.reload();
      },
    });
    const dialog = qs('#dialog-content');
    const field = qs('[name="name"]', dialog);
    if (name) {
      field.value = name;
      field.readOnly = true;
      qs('[name="value"]', dialog).focus();
    } else {
      field.focus();
    }
  }

  function bindRoles() {
    const root = qs('#roles');
    if (!root) return;
    const create = qs('[data-action="new-role"]');
    if (create) {
      create.addEventListener('click', () => {
        const dialog = roleDialog(messages.role_create_title, null, async () => {
          const result = await api('POST', '/api/roles', {id: qs('[name="id"]', dialog).value.trim(), ...roleBody(dialog)});
          if (!result.ok) return dialogError(dialog, result);
          flash(messages.saved);
          location.reload();
        });
      });
    }
    qsa('[data-action="edit-role"]').forEach(button => {
      button.addEventListener('click', () => {
        const values = JSON.parse(button.dataset.values);
        const dialog = roleDialog(messages.role_edit_title, values, async () => {
          const result = await api('PATCH', '/api/roles/' + path(button.dataset.role), roleBody(dialog));
          if (!result.ok) return dialogError(dialog, result);
          flash(messages.saved);
          location.reload();
        });
      });
    });
    const post = async (button, url) => {
      busy(button, true);
      const result = await api('POST', url);
      if (!result.ok) {
        busy(button, false);
        return toast(errorMessage(result));
      }
      location.reload();
    };
    qsa('[data-action="login"]').forEach(button => {
      button.addEventListener('click', () => post(button, '/api/roles/' + path(button.dataset.role) + '/login'));
    });
    qsa('[data-action="check-role"]').forEach(button => {
      button.addEventListener('click', () => post(button, '/api/roles/' + path(button.dataset.role) + '/check'));
    });
    qsa('[data-action="finish-login"]').forEach(button => {
      button.addEventListener('click', () => post(button, '/api/roles/' + path(button.dataset.role) + '/login/finish'));
    });
    qsa('[data-action="cancel-login"]').forEach(button => {
      button.addEventListener('click', () => post(button, '/api/roles/' + path(button.dataset.role) + '/login/cancel'));
    });
    qsa('[data-action="clear-role"]').forEach(button => {
      button.addEventListener('click', () => {
        confirmDialog(fill(messages.role_clear_title, {name: button.dataset.name}), messages.role_clear_body, messages.role_clear_action, async () => {
          const result = await api('DELETE', '/api/roles/' + path(button.dataset.role) + '/state');
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    });
    qsa('[data-action="delete-role"]').forEach(button => {
      button.addEventListener('click', () => {
        confirmDialog(fill(messages.role_delete_title, {name: button.dataset.name}), messages.role_delete_body, messages.role_delete_action, async () => {
          const result = await api('DELETE', '/api/roles/' + path(button.dataset.role));
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    });
    const newSecret = qs('[data-action="new-secret"]');
    if (newSecret) newSecret.addEventListener('click', () => secretDialog(messages.secret_create_title, ''));
    qsa('[data-action="edit-secret"]').forEach(button => {
      button.addEventListener('click', () => secretDialog(messages.secret_edit_title, button.dataset.name));
    });
    qsa('[data-action="delete-secret"]').forEach(button => {
      button.addEventListener('click', () => {
        confirmDialog(fill(messages.secret_delete_title, {name: button.dataset.name}), messages.secret_delete_body, messages.secret_delete_action, async () => {
          const result = await api('DELETE', '/api/secrets/' + path(button.dataset.name));
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    });
    // 誰能用（M8.1，ADR 0026）：登入角色與 Secrets 綁定的帳號與 API 用戶端；關掉對話框時有改過就重新載入
    async function grantsDialog(button) {
      const kind = button.dataset.kind === 'secret' ? 'secrets/' : 'roles/';
      const base = '/api/' + kind + path(button.dataset.target) + '/grants';
      let changed = false;
      const label = (name, id) => (name && name !== id ? fill(messages.grants_named, {name, id}) : id);
      const render = data => {
        const rows = [
          ...data.users.map(user => ({kind: messages.grants_user, text: label(user.displayName, user.username), body: {user: user.username}})),
          ...data.clients.map(client => ({kind: messages.grants_client, text: label(client.name, client.id), body: {client: client.id}})),
        ];
        const list = rows.length
          ? '<ul class="checklist">' + rows.map((row, index) =>
            '<li><span class="tag">' + esc(row.kind) + '</span> ' + esc(row.text) +
            ' <button class="text-btn" type="button" data-grant-remove="' + index + '">' + esc(messages.grants_remove) + '</button></li>').join('') + '</ul>'
          : '<p class="muted">' + esc(messages.grants_empty) + '</p>';
        const dialog = qs('#dialog-content');
        dialog.innerHTML = '<p>' + esc(messages['grants_intro_' + data.kind]) + '</p>' + list +
          '<form class="field-row" data-grant-add>' +
          '<label class="field">' + esc(messages.grants_who) + '<select name="kind"><option value="user">' + esc(messages.grants_user) +
          '</option><option value="client">' + esc(messages.grants_client) + '</option></select></label>' +
          '<label class="field">' + esc(messages.grants_name) + '<input name="name" required maxlength="64" autocomplete="off"></label>' +
          '<button class="button primary" type="submit">' + esc(messages.grants_add) + '</button></form>' +
          '<p class="form-error" role="alert"></p>';
        qsa('[data-grant-remove]', dialog).forEach(item => item.addEventListener('click', async () => {
          const result = await api('DELETE', base, rows[Number(item.dataset.grantRemove)].body);
          if (!result.ok) return toast(errorMessage(result));
          changed = true;
          render(result.data);
        }));
        qs('[data-grant-add]', dialog).addEventListener('submit', async event => {
          event.preventDefault();
          const values = new FormData(event.target);
          const name = String(values.get('name') || '').trim();
          const result = await api('POST', base, values.get('kind') === 'client' ? {client: name} : {user: name});
          if (!result.ok) {
            qs('.form-error', dialog).textContent = errorMessage(result);
            return;
          }
          changed = true;
          render(result.data);
        });
      };
      const result = await api('GET', base);
      if (!result.ok) return toast(errorMessage(result));
      modal(fill(messages.grants_title, {name: button.dataset.name}), '', null);
      render(result.data);
      $('#dialog').addEventListener('close', () => { if (changed) location.reload(); }, {once: true});
    }
    qsa('[data-action="grants"]').forEach(button => button.addEventListener('click', () => grantsDialog(button)));
    // 登入或檢查進行中：狀態改變時重新載入
    if (root.hasAttribute('data-poll')) {
      const states = () => qsa('tr[data-role]').map(row => row.dataset.state).join('|');
      const current = states();
      pollUntilChanged('/api/roles', current, data => data.roles.map(role => [role.activity || '', role.session ? role.session.status : '', role.status].join(':')).join('|'));
    }
  }

  // ---------------------------------------------------------------- 錄製

  function bindRecording() {
    const form = qs('#recording-form');
    if (!form) return;
    let mode = 'record';
    const field = name => form.elements.namedItem(name);
    const showMode = next => {
      mode = next;
      qsa('[data-mode]', form).forEach(tab => {
        const active = tab.dataset.mode === mode;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      qsa('[data-for]', form).forEach(element => { element.hidden = element.dataset.for !== mode; });
    };
    const defaults = JSON.parse((qs('#recording-defaults') || {}).textContent || '{}');
    const checked = name => form.querySelector('[name="' + name + '"]:checked');
    // 既有場景：顯示對應的說明；接著錄製時不用起始網址（從現有步驟最後的畫面開始）
    const showTarget = () => {
      const kind = checked('targetKind').value;
      qsa('[data-target]', form).forEach(element => { element.hidden = element.dataset.target !== kind; });
      const scene = defaults[field('existingId') ? field('existingId').value : ''] || {};
      const continueRadio = form.querySelector('[name="existingMode"][value="continue"]');
      if (continueRadio) {
        continueRadio.disabled = Boolean(scene.script);
        if (scene.script) form.querySelector('[name="existingMode"][value="replace"]').checked = true;
      }
      const existingMode = kind === 'existing' && checked('existingMode') ? checked('existingMode').value : '';
      const hint = existingMode === 'continue' ? 'continue-' + mode : existingMode;
      qsa('[data-hint]', form).forEach(element => {
        element.hidden = element.dataset.hint !== hint && !(element.dataset.hint === 'script' && kind === 'existing' && scene.script);
      });
      const continuing = existingMode === 'continue';
      qs('[data-url]', form).hidden = continuing;
      qs('[data-url-continue]', form).hidden = !continuing;
    };
    // 選既有場景時，預先填入它的起始網址、瀏覽器與登入角色
    const fillDefaults = () => {
      if (checked('targetKind').value !== 'existing') return;
      const scene = defaults[field('existingId').value];
      if (!scene) return;
      field('url').value = scene.url || '';
      if (scene.engine && qs('option[value="' + scene.engine + '"]', field('engine'))) field('engine').value = scene.engine;
      field('roleId').value = scene.roleId && qs('option[value="' + scene.roleId + '"]', field('roleId')) ? scene.roleId : '';
    };
    qsa('[data-mode]', form).forEach(tab => tab.addEventListener('click', () => { showMode(tab.dataset.mode); showTarget(); }));
    qsa('[name="targetKind"]', form).forEach(radio => radio.addEventListener('change', () => { fillDefaults(); showTarget(); }));
    qsa('[name="existingMode"]', form).forEach(radio => radio.addEventListener('change', showTarget));
    if (field('existingId')) field('existingId').addEventListener('change', () => { fillDefaults(); showTarget(); });
    fillDefaults();
    showTarget();
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const kind = checked('targetKind').value;
      const target = kind === 'new'
        ? {sceneId: field('sceneId').value.trim(), new: true, name: field('name').value.trim(), domainId: field('domainId').value || null, category: field('category').value.trim() || null}
        : {sceneId: field('existingId').value, new: false, mode: checked('existingMode').value};
      const body = {target, url: field('url').value.trim() || null, engine: field('engine').value, roleId: field('roleId').value || null};
      const button = qs('[data-for="' + mode + '"][type="submit"]', form);
      const list = qs('.form-issues', form);
      list.hidden = true;
      busy(button, true);
      const result = mode === 'record'
        ? await api('POST', '/api/recordings', body)
        : await api('POST', '/api/recordings/import', {...body, source: field('source').value});
      if (!result.ok) {
        busy(button, false);
        return showIssues(list, result);
      }
      flash(mode === 'record' ? messages.recording_started : messages.converted);
      location.href = '/recordings/' + path(result.data.id);
    });
    const root = qs('#recording');
    if (root && root.dataset.poll) {
      pollUntilChanged('/api/recordings/' + path(root.dataset.poll), 'recording', data => data.status);
    }
  }

  function bindRecordingDetail() {
    qsa('[data-action="cancel-recording"]').forEach(button => {
      button.addEventListener('click', async () => {
        busy(button, true);
        const result = await api('POST', '/api/recordings/' + path(button.dataset.recording) + '/cancel');
        if (!result.ok) {
          busy(button, false);
          return toast(errorMessage(result));
        }
        location.reload();
      });
    });
    const root = qs('#recording-detail');
    if (root && root.hasAttribute('data-poll')) {
      pollUntilChanged('/api/recordings/' + path(root.dataset.recording), root.dataset.status, data => data.status);
    }
  }

  // ---------------------------------------------------------------- 逐步調試

  function bindDebug() {
    const root = qs('#debug');
    if (!root) return;
    const scene = root.dataset.scene;
    const session = root.dataset.session;
    const start = qs('#debug-start');
    if (start) {
      const files = bindFileInputs(start);
      start.addEventListener('submit', async event => {
        event.preventDefault();
        if (files.pending()) return toast(messages.file_uploading);
        const field = name => start.elements.namedItem(name);
        let inputs;
        try {
          inputs = JSON.parse(field('inputs').value.trim() || '{}');
        } catch {
          inputs = null;
        }
        if (inputs === null || typeof inputs !== 'object' || Array.isArray(inputs)) {
          return listItems(qs('#problem-list'), [messages.json_invalid]);
        }
        const button = qs('[type="submit"]', start);
        busy(button, true);
        const result = await api('POST', '/api/scenes/' + path(scene) + '/debug', {
          revision: Number(field('revision').value),
          inputs,
          engine: field('engine').value || null,
          headless: field('headless').value === '1',
          baseUrl: field('baseUrl').value.trim() || null,
          restart: true,
        });
        if (!result.ok) {
          busy(button, false);
          const error = result.data && result.data.error;
          const problems = error && Array.isArray(error.problems) ? error.problems.map(item => item.message) : [];
          return listItems(qs('#problem-list'), problems.length ? problems : [errorMessage(result)]);
        }
        location.href = '/scenes/' + path(scene) + '/debug';
      });
    }
    if (!session) return;
    if (root.hasAttribute('data-poll')) {
      pollUntilChanged('/api/debug/' + path(session), root.dataset.status, data => data.status);
      return;
    }
    const base = '/api/debug/' + path(session);
    const command = async (button, method, url, body) => {
      const controls = qsa('#debug button, #page-actions button');
      const before = controls.map(element => element.disabled);
      controls.forEach(element => { element.disabled = true; });
      busy(button, true);
      const result = await api(method, url, body);
      if (!result.ok) {
        const error = result.data && result.data.error;
        if (result.status === 409 && error && error.code === 'confirm_required') {
          // 先把畫面還原：使用者關掉確認對話框（不再執行）時，頁面要能繼續操作
          busy(button, false);
          controls.forEach((element, index) => { element.disabled = before[index]; });
          return confirmDialog(messages.debug_confirm_title, error.message, messages.debug_confirm_action, async () => {
            $('#dialog').close();
            await command(button, method, url, {...(body || {}), force: true});
          });
        }
        flash(errorMessage(result));
      }
      location.reload();
    };
    // 迴圈的目前項（M7.1）：畫面上從 1 起，送出時從 0 起
    const choices = () => Object.fromEntries(qsa('[data-choice]').map(input => [input.dataset.choice, Math.max(0, (parseInt(input.value, 10) || 1) - 1)]));
    qsa('[data-action="debug-step"]').forEach(button => {
      button.addEventListener('click', () => {
        const body = {force: false, choices: choices()};
        if (button.dataset.path) body.path = JSON.parse(button.dataset.path);
        command(button, 'POST', base + '/steps/' + button.dataset.index, body);
      });
    });
    qsa('[data-action="debug-run-to"]').forEach(button => {
      button.addEventListener('click', () => command(button, 'POST', base + '/run-to/' + button.dataset.index));
    });
    const screenshot = qs('[data-action="debug-screenshot"]');
    if (screenshot) screenshot.addEventListener('click', () => command(screenshot, 'POST', base + '/screenshot'));
    const reset = qs('[data-action="debug-reset"]');
    if (reset) reset.addEventListener('click', () => command(reset, 'POST', base + '/reset'));
    const close = qs('[data-action="debug-close"]');
    if (close) {
      close.addEventListener('click', () => {
        confirmDialog(messages.debug_close_title, messages.debug_close_body, messages.debug_close_action, async () => {
          $('#dialog').close();
          await api('DELETE', base);
          location.reload();
        });
      });
    }
    const locator = qs('#locator-form');
    if (locator) {
      locator.addEventListener('submit', async event => {
        event.preventDefault();
        const button = qs('[type="submit"]', locator);
        busy(button, true);
        const result = await api('POST', base + '/locate', {locator: locator.elements.namedItem('locator').value});
        if (!result.ok) {
          busy(button, false);
          qs('.form-error', locator).textContent = errorMessage(result);
          return;
        }
        location.reload();
      });
    }
    const yaml = qs('#debug-yaml');
    if (yaml) {
      yaml.addEventListener('submit', async event => {
        event.preventDefault();
        const button = qs('[type="submit"]', yaml);
        const list = qs('.form-issues', yaml);
        list.hidden = true;
        busy(button, true);
        const saved = await api('POST', '/api/scenes/' + path(scene) + '/revisions', {
          baseRevision: Number(yaml.dataset.base),
          files: {'scenario.yaml': yaml.elements.namedItem('scenario.yaml').value},
          note: yaml.elements.namedItem('note').value.trim() || null,
        });
        if (!saved.ok) {
          busy(button, false);
          if (saved.status === 409 && saved.data && saved.data.error && saved.data.error.code === 'stale_base') return toast(messages.stale_base);
          return showIssues(list, saved);
        }
        const number = saved.data.number;
        const reloaded = await api('POST', base + '/reload', {revision: number});
        if (reloaded.ok) {
          flash(messages.saved + ' v' + number);
          return location.reload();
        }
        // 新版本已經存好，只是這個調試沒有換過去：留下說明，讓使用者選擇用新版本重新開始或留在原本的版本
        busy(button, false);
        yaml.dataset.base = String(number);
        const failed = qs('#debug-reload-failed', yaml);
        const current = {number: yaml.dataset.revision};
        qs('[data-message]', failed).textContent = fill(messages.debug_reload_failed, {number, reason: errorMessage(reloaded)});
        const restart = qs('[data-action="debug-restart"]', failed);
        const stay = qs('[data-action="debug-stay"]', failed);
        restart.textContent = fill(messages.debug_restart, {number});
        stay.textContent = fill(messages.debug_stay, current);
        restart.onclick = async () => {
          busy(restart, true);
          stay.disabled = true;
          const restarted = await api('POST', base + '/restart', {revision: number});
          if (!restarted.ok) {
            busy(restart, false);
            stay.disabled = false;
            return toast(errorMessage(restarted));
          }
          location.href = '/scenes/' + path(scene) + '/debug';
        };
        stay.onclick = () => location.reload();
        failed.hidden = false;
        failed.scrollIntoView({block: 'nearest'});
      });
    }
  }

  // ---------------------------------------------------------------- 自動化腳本、斷言腳本（只編輯一段）

  // 在文字框游標的位置插入文字，插入後選取插入的內容
  function insertAt(area, text) {
    const start = area.selectionStart;
    const end = area.selectionEnd;
    area.setRangeText(text, start, end, 'end');
    area.focus();
    area.dispatchEvent(new Event('input', {bubbles: true}));
  }

  // 第 line 行（從 1 開始）整行選取並捲到看得見的位置
  function selectLine(area, line) {
    const lines = area.value.split('\n');
    const start = lines.slice(0, line - 1).reduce((sum, item) => sum + item.length + 1, 0);
    area.focus();
    area.setSelectionRange(start, start + (lines[line - 1] || '').length);
    const height = parseFloat(getComputedStyle(area).lineHeight) || 20;
    area.scrollTop = Math.max(0, (line - 4) * height);
  }

  // 場景詳情頁的「腳本」區（2026-10-25）：自動化腳本（steps）與斷言腳本（verify）切換編輯；
  // 兩段有改的一起存成一個新版本（PUT /api/scenes/{id}/sections）。不換頁：錄製端的視窗沒有上一頁。
  function bindScripts() {
    const panel = qs('#script');
    if (!panel) return null;
    const form = qs('#script-form');
    const tabs = qsa('[data-script-tab]', panel);
    const show = part => {
      // Python 節點的分頁是檔案：卡片的「自動化腳本」「斷言腳本」連結對到那支腳本的分頁
      const roles = {steps: 'automation', verify: 'assertion'};
      const byRole = tabs.find(tab => tab.dataset.scriptRole && tab.dataset.scriptRole === roles[part]);
      if (byRole) part = byRole.dataset.scriptTab;
      if (!tabs.some(tab => tab.dataset.scriptTab === part)) return;
      tabs.forEach(tab => {
        const active = tab.dataset.scriptTab === part;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      qsa('[data-script-part]', panel).forEach(element => { element.hidden = element.dataset.scriptPart !== part; });
      if (form) form.dataset.key = part;
    };
    tabs.forEach(tab => tab.addEventListener('click', () => show(tab.dataset.scriptTab)));
    if (!form) return show;
    const scene = form.dataset.scene;
    const archived = panel.dataset.archived === '1';
    const areas = {steps: form.elements.namedItem('steps'), verify: form.elements.namedItem('verify')};
    const saved = {steps: areas.steps.value, verify: areas.verify.value};
    const state = qs('#script-state');
    const save = qs('[data-action="save-scripts"]', form);
    const list = qs('#script-issues');
    const label = part => messages['script_' + part];
    const changed = () => Object.keys(areas).filter(part => areas[part].value !== saved[part]);
    const refresh = () => {
      const parts = changed();
      save.disabled = archived || parts.length === 0;
      state.textContent = parts.length
        ? fill(messages.scripts_unsaved, {parts: parts.map(label).join(messages.list_separator)})
        : fill(messages.scripts_state, {number: form.dataset.base});
    };
    form.addEventListener('input', refresh);
    window.addEventListener('beforeunload', event => {
      if (changed().length) { event.preventDefault(); event.returnValue = ''; }
    });
    // 入參、出參存成新版本時，接著用那個版本當基準（只換掉這兩段，不會蓋掉入參、出參）
    document.addEventListener('scene-revision', event => {
      if (event.detail.source === 'scripts') return;
      form.dataset.base = event.detail.number;
      refresh();
    });
    qsa('[data-insert]', form).forEach(chip => chip.addEventListener('click', () => insertAt(areas[form.dataset.key], chip.dataset.insert)));
    // 斷言範本：接在最後，縮排跟著現有的項目
    const rules = {notEmpty: 'notEmpty: true', equals: 'equals: ""', contains: 'contains: ""', matches: 'matches: "^$"'};
    // JSON 寫法的場景檔（2026-11-10）：斷言腳本是 {"verify": [...]}，讀成資料加一條再寫回，游標放在 name
    const jsonRules = {notEmpty: true, equals: '', contains: '', matches: '^$'};
    const insertJsonCheck = (area, rule) => {
      let data;
      try { data = area.value.trim() ? JSON.parse(area.value) : {}; } catch { data = null; }
      if (!data || typeof data !== 'object' || Array.isArray(data)) return toast(messages.json_insert_invalid);
      if (!Array.isArray(data.verify)) data.verify = [];
      data.verify.push({name: '', value: '{{ facts. }}', [rule]: jsonRules[rule]});
      area.value = JSON.stringify(data, null, 2) + '\n';
      const marker = '"name": "';
      const position = area.value.lastIndexOf(marker) + marker.length;
      area.focus();
      area.setSelectionRange(position, position);
      refresh();
    };
    qsa('[data-insert-check]', form).forEach(button => button.addEventListener('click', () => {
      const area = areas.verify;
      if (form.dataset.format === 'json') return insertJsonCheck(area, button.dataset.insertCheck);
      const found = /^( *)- /m.exec(area.value.replace(/^verify:.*$/m, ''));
      const indent = found ? found[1] : '  ';
      let text = area.value.replace(/\s+$/, '');
      if (!/^verify\s*:/m.test(text)) text = (text ? text + '\n' : '') + 'verify:';
      const item = [indent + '- name: ', indent + '  value: "{{ facts. }}"', indent + '  ' + rules[button.dataset.insertCheck]];
      area.value = text + '\n' + item.join('\n') + '\n';
      const position = area.value.lastIndexOf('- name: ') + '- name: '.length;
      area.focus();
      area.setSelectionRange(position, position);
      refresh();
    }));
    // 校驗問題：標出在哪一段的第幾行，點一下切到那一段、選到那一行
    const showIssues = result => {
      const error = result.data && result.data.error;
      const issues = error && Array.isArray(error.issues) ? error.issues : [];
      list.innerHTML = '<li>' + esc(errorMessage(result)) + '</li>' + issues.map((issue, index) => {
        const where = issue.section && issue.sectionLine ? label(issue.section) + ' ' + fill(messages.section_line, {line: issue.sectionLine}) + '  ' : '';
        return '<li><button type="button" class="text-btn" data-issue="' + index + '">' + esc(where + (issue.message || issue.text || '')) + '</button></li>';
      }).join('');
      list.hidden = false;
      qsa('[data-issue]', list).forEach(button => {
        const issue = issues[Number(button.dataset.issue)];
        button.disabled = !issue.section || !issue.sectionLine || !areas[issue.section];
        button.addEventListener('click', () => { show(issue.section); selectLine(areas[issue.section], issue.sectionLine); });
      });
      list.scrollIntoView({block: 'nearest'});
    };
    const submit = async () => {
      const parts = changed();
      if (!parts.length || archived) return;
      list.hidden = true;
      busy(save, true); form.inert = true;
      const result = await api('PUT', '/api/scenes/' + path(scene) + '/sections', {
        baseRevision: Number(form.dataset.base),
        sections: Object.fromEntries(parts.map(part => [part, areas[part].value])),
        note: form.elements.namedItem('note').value.trim() || null,
      });
      busy(save, false); form.inert = false;
      if (!result.ok) {
        if (result.status === 409 && result.data && result.data.error && result.data.error.code === 'stale_base') return toast(messages.stale_base);
        return showIssues(result);
      }
      const number = result.data.number;
      parts.forEach(part => { saved[part] = areas[part].value; });
      form.elements.namedItem('note').value = '';
      form.dataset.base = number;
      refresh();
      let notice = qs('#script-saved');
      if (!notice) { notice = document.createElement('div'); notice.id = 'script-saved'; notice.className = 'notice contract-next'; notice.setAttribute('role', 'status'); form.prepend(notice); }
      notice.innerHTML = '<span>' + esc(fill(messages.contract_saved_next, {number})) + '</span><a class="button" href="/scenes/' + path(scene) + '/run?purpose=validation&revision=' + number + '">' + esc(messages.validate_next) + '</a>';
      toast(messages.saved + ' v' + number);
      document.dispatchEvent(new CustomEvent('scene-revision', {detail: {number, source: 'scripts'}}));
      await refreshSceneSummary(scene);
    };
    form.addEventListener('submit', event => { event.preventDefault(); submit(); });
    refresh();
    return show;
  }

  // 場景詳情頁的區域連結（卡片與頁面上方的 #steps、#verify、#inputs、#outputs、#runs…）：
  // 切到對應的分頁並捲到那一區；同一頁內點連結也一樣（不留下上一頁的紀錄）。
  // 捲動只在這裡做：入參與出參、預覽等內容載入後版面會變，跳過去後的幾秒內、使用者還沒自己
  // 捲動或操作之前，版面一變就重新對齊。目標區塊閃一下外框：入參與出參左右並排時看得出是哪一個。
  function bindSceneAnchors(showScript) {
    const pageArea = qs('.scene-page');
    if (!pageArea) return;
    const targets = {versions: 'scene-versions', inputs: 'contract-inputs', outputs: 'contract-outputs', steps: 'script', verify: 'script'};
    let current = null;
    let holdUntil = 0;
    const align = smooth => current?.scrollIntoView({block: 'start', behavior: smooth ? 'smooth' : 'auto'});
    const go = (hash, smooth) => {
      const name = hash.replace(/^#/, '');
      if (!name) return;
      if ((name === 'steps' || name === 'verify') && showScript) showScript(name);
      const target = document.getElementById(targets[name] || name);
      if (!target) return;
      current = target;
      holdUntil = performance.now() + 4000;
      align(smooth);
      qsa('.scene-jump a').forEach(link => link.classList.toggle('active', link.getAttribute('href') === '#' + name));
      target.classList.remove('anchor-hit');
      void target.offsetWidth;  // 重新開始動畫
      target.classList.add('anchor-hit');
    };
    const release = () => { holdUntil = 0; };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(type => window.addEventListener(type, release, {capture: true, passive: true}));
    const settle = () => { if (current && performance.now() < holdUntil) align(false); };
    // 區域連結列在窄視窗會換行：留給它的高度跟著實際高度（CSS 的 --scene-jump-height）
    const jump = qs('.scene-jump', pageArea);
    const measure = () => { if (jump) pageArea.style.setProperty('--scene-jump-height', jump.offsetHeight + 'px'); };
    measure();
    if ('ResizeObserver' in window) {
      new ResizeObserver(settle).observe(pageArea);
      if (jump) new ResizeObserver(() => { measure(); settle(); }).observe(jump);
    }
    document.addEventListener('scene-layout', settle);
    pageArea.addEventListener('animationend', event => event.target.classList.remove('anchor-hit'));
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || link.closest('#sidenav, #topnav') || link.classList.contains('skip')) return;
      event.preventDefault();
      history.replaceState(null, '', link.getAttribute('href'));
      go(link.getAttribute('href'), true);
    });
    window.addEventListener('hashchange', () => go(location.hash, true));
    // 等版面排好再捲動，位置才準
    requestAnimationFrame(() => go(location.hash, false));
  }

  // ---------------------------------------------------------------- 入參與出參的表單

  // 表單上的文字 → 型別正確的值；轉不了就保留原文，讓伺服器的校驗說明哪裡不對
  function typed(text, type) {
    const value = text.trim();
    if (value === '') return null;
    if (type === 'integer' && /^[-+]?\d+$/.test(value)) return Number(value);
    if (type === 'number' && !Number.isNaN(Number(value))) return Number(value);
    if (type === 'boolean' && (value === 'true' || value === 'false')) return value === 'true';
    if (type === 'array' || type === 'object') {
      // array、object 入參（ADR 0020）：預設值寫 JSON
      try { return JSON.parse(value); } catch { /* 交給伺服器說明哪裡不對 */ }
    }
    return value;
  }

  function enumValues(text, type) {
    const value = text.trim();
    if (!value) return null;
    if (value.startsWith('[')) {
      try { return JSON.parse(value); } catch { /* 交給下面當成逗號分隔 */ }
    }
    return value.split(/[,，\n]/).map(item => item.trim()).filter(Boolean).map(item => typed(item, type));
  }

  const RULE_KEYS = ['minLength', 'maxLength', 'pattern', 'minimum', 'maximum', 'enum', 'accept', 'maxSize', 'multiple'];

  // 一列的限制摘要（DSL 的寫法，各語言相同）；沒有限制時顯示 —
  function ruleSummary(row) {
    const parts = RULE_KEYS.filter(key => {
      const field = qs('[name="' + key + '"]', row.nextElementSibling);
      if (!field || field.closest('label').hidden) return false;
      return field.type === 'checkbox' ? field.checked : field.value.trim() !== '';
    });
    return parts.length ? parts.join(' · ') : '—';
  }

  // 依型別只顯示用得到的限制；預設值的輸入框跟著型別換
  function applyType(row) {
    const type = qs('[name="type"]', row).value;
    const rules = row.nextElementSibling;
    qsa('[data-types]', rules).forEach(item => { item.hidden = !item.dataset.types.split(' ').includes(type); });
    const fallback = qs('[name="default"]', row);
    if (fallback) {
      fallback.inputMode = type === 'integer' || type === 'number' ? 'decimal' : 'text';
      fallback.placeholder = type === 'boolean' ? 'true / false'
        : type === 'array' ? '["甲", "乙"]'
        : type === 'object' ? '{"key": "value"}'
        : fallback.dataset.placeholder;
    }
    qs('[data-rule-summary]', row).textContent = ruleSummary(row);
  }

  function setRequired(row) {
    const required = qs('[name="required"]', row);
    const fallback = qs('[name="default"]', row);
    if (!required || !fallback) return;
    fallback.disabled = required.checked;
    if (required.checked) fallback.value = '';
  }

  function contractRowFrom(editor, name, spec) {
    const fragment = qs('template[data-row]', editor).content.cloneNode(true);
    const row = qs('tr.edit-row', fragment);
    const rules = qs('tr.rule-row', fragment);
    const set = (root, key, value) => {
      const field = qs('[name="' + key + '"]', root);
      if (!field || value === undefined || value === null) return;
      if (field.type === 'checkbox') field.checked = value === true;
      else field.value = typeof value === 'string' ? value : JSON.stringify(value);
    };
    row.dataset.previous = name || '';
    set(row, 'name', name);
    set(row, 'type', spec.type || 'string');
    set(row, 'description', spec.description);
    set(row, 'from', spec.from);
    const fallback = qs('[name="default"]', row);
    if (fallback) {
      fallback.dataset.placeholder = fallback.placeholder;
      qs('[name="required"]', row).checked = name !== '' && (spec.default === undefined || spec.default === null);
      set(row, 'default', spec.default);
    }
    RULE_KEYS.forEach(key => set(rules, key, (key === 'enum' || key === 'accept') && Array.isArray(spec[key]) ? spec[key].join(', ') : spec[key]));
    return fragment;
  }

  function contractItem(row) {
    const rules = row.nextElementSibling;
    const get = (root, name) => {
      const field = qs('[name="' + name + '"]', root);
      return field && !(field.closest('label') && field.closest('label').hidden) ? field.value : '';
    };
    const number = name => (get(rules, name).trim() === '' ? null : Number(get(rules, name)));
    const type = get(row, 'type');
    // 出參沒有 multiple（檔案出參是一個檔案，ADR 0020）
    const multiple = qs('[name="multiple"]', rules);
    const item = {
      name: get(row, 'name').trim(),
      previous: row.dataset.previous || null,
      type,
      description: get(row, 'description').trim() || null,
      enum: enumValues(get(rules, 'enum'), type),
      minLength: number('minLength'),
      maxLength: number('maxLength'),
      pattern: get(rules, 'pattern').trim() || null,
      minimum: number('minimum'),
      maximum: number('maximum'),
      // 檔案入參（M7c）：accept 是清單，multiple 沒勾就不寫
      accept: get(rules, 'accept').split(/[,，\s]+/).map(item => item.trim()).filter(Boolean),
      maxSize: get(rules, 'maxSize').trim() || null,
      multiple: type === 'file' && multiple && multiple.checked ? true : null,
    };
    if (!item.accept.length) item.accept = null;
    const required = qs('[name="required"]', row);
    if (required) {
      // 必填＝沒有預設值；不是必填的文字入參，預設值可以是空字串
      const text = get(row, 'default');
      item.default = required.checked ? null : (text.trim() === '' && type === 'string' ? '' : typed(text, type));
    }
    if (qs('[name="from"]', row)) item.from = get(row, 'from').trim() || null;
    return item;
  }

  function bindContract() {
    const host = qs('#contract-workspace');
    if (!host) return;
    const data = JSON.parse(qs('#contract-data').textContent || '{}');
    const scene = host.dataset.scene;
    // 原文跟著場景檔的寫法：JSON 寫法的場景檔，表格切到原文、存檔時都用 JSON（2026-11-10）
    const format = host.dataset.format === 'json' ? 'json' : 'yaml';
    let base = Number(host.dataset.base), dirty = false, loaded = false, working = false;
    let previewSeq = 0, previewTimer, sample = null, pendingRenames = {};
    const state = qs('#contract-state'), saveButton = qs('[data-action="save-contract"]');
    const archived = host.dataset.archived === '1';
    const markDirty = () => {
      dirty = true;
      schedulePreviews();
      state.textContent = messages.contract_unsaved;
      saveButton.disabled = !loaded || archived || working;
      qs('#contract-next').hidden = true;
    };
    host.addEventListener('input', markDirty);
    host.addEventListener('change', markDirty);
    // 同一頁的腳本區存了新版本：接著用那個版本當基準（腳本區只換掉步驟、斷言，入參與出參不變）
    document.addEventListener('scene-revision', event => {
      if (event.detail.source === 'contract') return;
      base = event.detail.number;
      host.dataset.base = base;
      if (!dirty) state.textContent = fill(messages.contract_based_on, {number: base});
      schedulePreviews();
    });
    window.addEventListener('beforeunload', event => {
      if (dirty) { event.preventDefault(); event.returnValue = ''; }
    });
    const fillRows = (editor, specs) => {
      const body = qs('[data-rows]', editor);
      body.innerHTML = '';
      // 頁面帶的初始資料是 [名稱, 規格] 的清單（保留順序）；原文切回表格時是物件
      (Array.isArray(specs) ? specs : Object.entries(specs || {})).forEach(([name, spec]) => body.appendChild(contractRowFrom(editor, name, spec)));
      qsa('tr.edit-row', body).forEach(row => { applyType(row); setRequired(row); });
    };
    const items = editor => qsa('tr.edit-row', editor).map(contractItem);
    const view = editor => qs('[data-view].active', editor).dataset.view;
    const issues = (editor, result) => {
      const list = qs('.form-issues', editor);
      const error = result.data && result.data.error;
      const found = error && Array.isArray(error.issues) ? error.issues : [];
      const lines = found.map(issue => (issue.sectionLine ? fill(messages.section_line, {line: issue.sectionLine}) + '  ' : '') + (issue.message || issue.text || ''));
      const problems = error && Array.isArray(error.problems) ? error.problems.map(item => item.message) : [];
      list.innerHTML = [errorMessage(result), ...lines, ...problems].map(item => '<li>' + esc(item) + '</li>').join('');
      list.hidden = false;
    };
    const mergedRenames = rows => {
      const next = {...pendingRenames};
      rows.forEach(item => {
        if (!item.previous || item.previous === item.name) return;
        const origins = Object.entries(pendingRenames).filter(([, target]) => target === item.previous).map(([origin]) => origin);
        (origins.length ? origins : [item.previous]).forEach(origin => { next[origin] = item.name; });
      });
      return Object.fromEntries(Object.entries(next).filter(([origin, target]) => origin !== target));
    };
    const showView = async (editor, next) => {
      if (!loaded || working || editor.inert || view(editor) === next) return;
      editor.inert = true;
      const kind = editor.dataset.kind;
      const area = qs('[name="yaml"]', editor);
      qs('.form-issues', editor).hidden = true;
      // 表格 → YAML：由伺服器產生和存檔一樣的寫法；YAML → 表格：先校驗，再用結果重建表格
      const result = next === 'yaml'
        ? await api('POST', '/api/contract/render', {key: kind, items: items(editor), format})
        : await api('POST', '/api/scenes/' + path(scene) + '/contract-yaml/preview', await payload());
      editor.inert = false;
      if (!result.ok) return issues(editor, result);
      if (next === 'yaml') {
        if (kind === 'inputs') pendingRenames = mergedRenames(items(editor));
        area.value = result.data.text;
      }
      else fillRows(editor, result.data[kind]);
      qsa('[data-view]', editor).forEach(tab => {
        const active = tab.dataset.view === next;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
      });
      qsa('[data-view-panel]', editor).forEach(panel => { panel.hidden = panel.dataset.viewPanel !== next; });
    };
    qsa('.contract-editor').forEach(editor => {
      const kind = editor.dataset.kind;
      fillRows(editor, data[kind]);
      qsa('[data-view]', editor).forEach(tab => tab.addEventListener('click', () => showView(editor, tab.dataset.view)));
      editor.addEventListener('change', event => {
        const row = event.target.closest('tr.edit-row') || (event.target.closest('tr.rule-row') || {}).previousElementSibling;
        if (!row) return;
        if (event.target.name === 'type') applyType(row);
        if (event.target.name === 'required') setRequired(row);
        qs('[data-rule-summary]', row).textContent = ruleSummary(row);
      });
      editor.addEventListener('click', event => {
        const button = event.target.closest('button[data-action]');
        if (!button || working || archived) return;
        const row = button.closest('tr.edit-row');
        const action = button.dataset.action;
        if (['remove-row', 'move-up', 'move-down', 'add-row'].includes(action)) markDirty();
        if (action === 'toggle-rules') {
          const rules = row.nextElementSibling;
          rules.hidden = !rules.hidden;
          button.setAttribute('aria-expanded', String(!rules.hidden));
        } else if (action === 'remove-row') {
          row.nextElementSibling.remove();
          row.remove();
        } else if (action === 'move-up' && row.previousElementSibling) {
          const before = row.previousElementSibling.previousElementSibling;
          before.before(row, row.nextElementSibling);
        } else if (action === 'move-down' && row.nextElementSibling.nextElementSibling) {
          const after = row.nextElementSibling.nextElementSibling.nextElementSibling;
          after.after(row, row.nextElementSibling);
        } else if (action === 'add-row') {
          const body = qs('[data-rows]', editor);
          body.appendChild(contractRowFrom(editor, '', {type: 'string'}));
          const added = qsa('tr.edit-row', body).pop();
          applyType(added);
          qs('[name="name"]', added).focus();
        }
      });
    });
    const payload = async (silent = false) => {
      const value = {baseRevision: base, note: qs('[name="contract-note"]').value.trim() || null, renames: {...pendingRenames}};
      for (const editor of qsa('.contract-editor', host)) {
        const kind = editor.dataset.kind;
        if (view(editor) === 'yaml') value[kind] = qs('[name="yaml"]', editor).value;
        else {
          const rows = items(editor);
          const rendered = await api('POST', '/api/contract/render', {key: kind, items: rows, format});
          if (!rendered.ok) { if (!silent) issues(editor, rendered); return null; }
          value[kind] = rendered.data.text;
          if (kind === 'inputs') value.renames = mergedRenames(rows);
        }
      }
      return value;
    };
    const showErrors = result => {
      const list = qs('#contract-issues');
      const found = result.data?.error?.issues || [];
      list.innerHTML = '<li>' + esc(errorMessage(result)) + '</li>' + found.map((item, index) =>
        '<li><button type="button" class="text-btn" data-contract-issue="' + index + '">' + esc((item.section || '') + (item.sectionLine ? ':' + item.sectionLine : '') + ' ' + (item.message || item.text || '')) + '</button></li>').join('');
      list.hidden = false;
      qsa('[data-contract-issue]', list).forEach(button => {
        const item = found[Number(button.dataset.contractIssue)];
        button.disabled = !item.section || !item.sectionLine;
        button.addEventListener('click', async () => {
          const editor = qs('#contract-' + item.section);
          await showView(editor, 'yaml');
          selectLine(qs('[name="yaml"]', editor), item.sectionLine);
        });
      });
    };
    const loadWorkspace = async () => {
      const result = await api('GET', '/api/scenes/' + path(scene) + '/contract-workspace?revision=' + base);
      if (!result.ok) { showErrors(result); return false; }
      qsa('.contract-editor', host).forEach(editor => {
        qs('[name="yaml"]', editor).value = result.data.yaml[editor.dataset.kind];
        qsa('input, textarea, select, button', editor).forEach(field => { field.disabled = archived; });
      });
      sample = result.data.sample;
      loaded = true;
      return true;
    };
    const setPreview = (name, value, source, error = false) => {
      const tile = qs('#contract-preview-' + name);
      tile.setAttribute('aria-busy', 'false');
      tile.dataset.error = String(error);
      qs('[data-preview-source]', tile).textContent = source;
      qs('[data-preview-value]', tile).textContent = value === null ? '' : JSON.stringify(value, null, 2);
    };
    const showSample = () => {
      let source = sample
        ? fill(messages.contract_sample_source, {number: base, run: sample.runId})
        : fill(messages.contract_sample_empty, {number: base});
      if (dirty) source += ' ' + messages.contract_sample_draft;
      setPreview('sample', sample?.values || {}, source);
    };
    const refreshPreviews = async seq => {
      if (!loaded || working || seq !== previewSeq) return;
      // 唯讀預覽不彈出儲存錯誤；無效草稿清掉舊結果，避免誤認為目前內容。
      const value = await payload(true);
      if (seq !== previewSeq) return;
      const result = value && await api('POST', '/api/scenes/' + path(scene) + '/contract-yaml/preview', value);
      if (seq !== previewSeq) return;
      if (!result?.ok) {
        ['defaults', 'mapping'].forEach(name => setPreview(name, null, messages.contract_preview_invalid, true));
        return;
      }
      let source = messages.contract_preview_draft;
      const required = result.data.inputs.filter(([, spec]) => spec.default === undefined || spec.default === null).map(([name]) => name);
      if (required.length) source += ' ' + fill(messages.contract_required, {names: required.join(', ')});
      setPreview('defaults', Object.fromEntries(result.data.inputs.filter(([, spec]) => spec.default !== undefined && spec.default !== null).map(([name, spec]) => [name, spec.default])), source);
      setPreview('mapping', Object.fromEntries(result.data.outputs.map(([name, spec]) => [name, spec.from || messages.contract_script_output])), messages.contract_preview_draft);
    };
    const schedulePreviews = () => {
      const seq = ++previewSeq;
      clearTimeout(previewTimer);
      if (!loaded || working) return;
      showSample();
      ['defaults', 'mapping'].forEach(name => {
        const tile = qs('#contract-preview-' + name);
        tile.setAttribute('aria-busy', 'true');
        tile.dataset.error = 'false';
        qs('[data-preview-source]', tile).textContent = messages.working;
      });
      previewTimer = setTimeout(() => refreshPreviews(seq), 300);
    };
    saveButton.addEventListener('click', async () => {
      if (!loaded || !dirty || archived || working) return;
      working = true;
      host.inert = true;
      previewSeq += 1;
      busy(saveButton, true);
      qs('#contract-issues').hidden = true;
      try {
        const value = await payload();
        if (!value) return;
        const result = await api('PUT', '/api/scenes/' + path(scene) + '/contract-yaml', value);
        if (!result.ok) return showErrors(result);
        base = result.data.number;
        host.dataset.base = base;
        pendingRenames = {};
        dirty = false;
        // 儲存後原地更新原文與版本，不跳走、不保留舊表格覆寫新版本。
        await loadWorkspace();
        for (const editor of qsa('.contract-editor', host)) {
          qsa('[data-view]', editor).forEach(tab => {
            const active = tab.dataset.view === 'yaml';
            tab.classList.toggle('active', active); tab.setAttribute('aria-selected', String(active));
          });
          qsa('[data-view-panel]', editor).forEach(panel => { panel.hidden = panel.dataset.viewPanel !== 'yaml'; });
        }
        state.textContent = messages.contract_saved + ' · v' + base;
        qs('#contract-next span').textContent = fill(messages.contract_saved_next, {number: base});
        qs('[data-validate-contract]').href = '/scenes/' + path(scene) + '/run?purpose=validation&revision=' + base;
        qs('#contract-next').hidden = false;
        document.dispatchEvent(new CustomEvent('scene-revision', {detail: {number: base, source: 'contract'}}));
        await refreshSceneSummary(scene);
      } finally {
        working = false; host.inert = false; busy(saveButton, false);
        saveButton.disabled = !dirty || archived;
        schedulePreviews();
      }
    });
    loadWorkspace().then(ok => {
      if (!ok) {
        ['defaults', 'sample', 'mapping'].forEach(name => setPreview(name, null, messages.contract_preview_invalid, true));
        return;
      }
      schedulePreviews();
      // 捲動交給 bindSceneAnchors（這裡再捲會把編輯區移到畫面中間）：只把游標放進原文，
      // 再請它依載入後的版面重新對齊
      const kind = location.hash.slice(1).replace('contract-', '');
      if (['inputs', 'outputs'].includes(kind)) qs('#contract-' + kind + ' [name="yaml"]').focus({preventScroll: true});
      document.dispatchEvent(new Event('scene-layout'));
    });
  }

  // ---------------------------------------------------------------- 重新執行

  function bindRerun() {
    qsa('[data-action="rerun"]').forEach(button => {
      button.addEventListener('click', async () => {
        busy(button, true);
        const result = await api('POST', '/api/runs/' + path(button.dataset.run) + '/rerun', {idempotencyKey: newKey()});
        if (!result.ok) {
          busy(button, false);
          return toast(errorMessage(result));
        }
        flash(messages.rerun_started);
        location.href = '/runs/' + path(result.data.id);
      });
    });
  }

  // ---------------------------------------------------------------- 自由試驗場（M6）

  // 試驗場頁面的文字（訊息目錄的 wfjs.*），放在頁面的 #workflow-messages
  function pageText() {
    const element = qs('#workflow-messages');
    return element ? JSON.parse(element.textContent) : {};
  }

  function problemLines(result) {
    const error = result.data && result.data.error;
    return error && Array.isArray(error.problems) ? error.problems.map(item => item.message) : [];
  }

  function workflowDialog(title, values, label, run) {
    modal(title, qs('#workflow-form').innerHTML, {label, run});
    const dialog = qs('#dialog-content');
    if (values) {
      qs('[name="name"]', dialog).value = values.name;
      qs('[name="description"]', dialog).value = values.description || '';
    }
    qs('[name="name"]', dialog).focus();
    return dialog;
  }

  function workflowIssues(problems, definition, workflowId, locate = false) {
    const text = pageText();
    return problems.map((item, index) => {
      const node = definition.nodes.find(node => node.id === item.node);
      const context = item.node ? fill(text.problem_context, {node: item.node, scene: node?.sceneId || '—'}) + (item.input ? ' · ' + item.input : '') : '';
      const href = '/playground/' + path(workflowId) + (item.node ? '?node=' + path(item.node) + (item.input ? '&input=' + path(item.input) : '') : '#workflow-problems');
      const action = locate
        ? (node ? '<button class="text-btn" data-locate-problem="' + index + '">' + esc(text.locate_problem) + '</button>' : '')
        : '<a class="text-btn" href="' + esc(href) + '">' + esc(text.open_problem) + '</a>';
      return '<li>' + (context ? '<strong>' + esc(context) + '</strong>' : '') + '<span>' + esc(item.message) + '</span> ' + action + '</li>';
    }).join('');
  }

  function bindIssueLocations(container, problems, locate) {
    if (!locate) return;
    qsa('[data-locate-problem]', container).forEach(button => button.addEventListener('click', () => {
      if (container.closest('#dialog')) $('#dialog').close();
      locate(problems[Number(button.dataset.locateProblem)]);
    }));
  }

  function showWorkflowIssues(workflow, locate) {
    modal(pageText().fix_problems, '<ul class="workflow-issue-list">' + workflowIssues(workflow.problems, workflow.definition, workflow.id, !!locate) + '</ul>', null);
    bindIssueLocations(qs('#dialog-content'), workflow.problems, locate);
  }

  // 卡片與畫布共用同一份執行設定及 API；伺服器仍負責最後檢查。
  function openWorkflowRun(workflow, locate, onProblems, onStarted) {
    const text = pageText(), key = newKey();
    modal(fill(text.run_named, {name: workflow.name}), qs('#workflow-run-form').innerHTML, {label: text.run_action, run: async () => {
      const dialog = qs('#dialog-content');
      const engine = qs('[name="engine"]', dialog).value || null;
      const headless = (qs('[name="headless"]:checked', dialog) || {value: '1'}).value === '1';
      const target = chosenTarget(dialog);
      // 驗證最新版本，或執行發布的版本（M11 PR 2）
      const purpose = (qs('[name="purpose"]:checked', dialog) || {value: 'validation'}).value;
      busy($('#dialog-action'), true);
      const result = await api('POST', '/api/workflows/' + path(workflow.id) + '/runs', {engine, headless, target, purpose, idempotencyKey: key});
      busy($('#dialog-action'), false);
      if (!result.ok) {
        qs('.form-error', dialog).textContent = errorMessage(result);
        const problems = result.data?.error?.problems || [];
        const list = qs('.form-issues', dialog);
        list.classList.add('workflow-issue-list');
        list.innerHTML = workflowIssues(problems, workflow.definition, workflow.id, !!locate);
        list.hidden = problems.length === 0;
        bindIssueLocations(dialog, problems, locate);
        if (problems.length && onProblems) onProblems(problems);
        return;
      }
      if (onStarted) { $('#dialog').close(); onStarted(result.data); }
      else location.href = '/playground/runs/' + path(result.data.id);
    }});
    const dialog = qs('#dialog-content');
    bindTargetChoice(dialog);
    const execution = qs('[name="purpose"][value="execution"]', dialog);
    if (execution) {
      if (workflow.publishedRevision) execution.checked = true;
      else {
        execution.disabled = true;
        const hint = qs('[data-purpose-hint]', dialog);
        hint.textContent = hint.dataset.unpublished;
      }
    }
  }

  // 發布組合場景的版本（M11 PR 2）：和場景相同的確認對話框，發布後重新載入頁面
  function bindCompositePublish() {
    qsa('[data-action="publish-composite"]').forEach(button => {
      if (button.dataset.bound) return;
      button.dataset.bound = '1';
      button.addEventListener('click', () => {
        const number = button.dataset.revision;
        confirmDialog(messages.publish_title + ' v' + number, messages.publish_body, messages.publish_action, async () => {
          const url = '/api/workflows/' + path(button.dataset.workflow) + '/revisions/' + path(number) + '/publish';
          const result = await api('POST', url);
          $('#dialog').close();
          if (!result.ok) return toast([errorMessage(result), ...problemLines(result)].join('\n'));
          flash(messages.published);
          location.reload();
        });
      });
    });
  }

  // 存檔產生新版本後，重新取一次頁面，換掉版本、依賴與頁首的版本說明；畫布不動（2026-11-13）
  async function refreshCompositeSummary() {
    if (!qs('#composite-revisions')) return;
    const response = await fetch(location.pathname, {headers: {Accept: 'text/html'}});
    if (!response.ok) return;
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    for (const id of ['workflow-revision', 'composite-dependencies', 'composite-revisions', 'composite-verifications']) {
      const next = qs('#' + id, page), current = qs('#' + id);
      if (next && current) current.replaceWith(next);
    }
    bindCompositePublish(); bindCompositeValidate(); localizeTimes();
  }

  // 組合場景的代號、領域、封存，以及驗證指定的版本（M11 收尾）
  function bindCompositeSettings() {
    const form = qs('form[data-action="composite-settings"]');
    if (form) {
      form.addEventListener('submit', async event => {
        event.preventDefault();
        const body = {
          code: form.elements.namedItem('code').value.trim(),
          domainId: form.elements.namedItem('domainId').value,
          archived: form.elements.namedItem('archived').checked,
          projectId: form.elements.namedItem('projectId').value,
        };
        const result = await api('PATCH', '/api/workflows/' + path(form.dataset.workflow), body);
        if (!result.ok) {
          qs('.form-error', form).textContent = errorMessage(result);
          return;
        }
        flash(messages.saved);
        location.reload();
      });
    }
    bindCompositeValidate();
  }

  // 版本表裡「驗證這個版本」的按鈕；存檔後版本表會換掉，所以可以重複呼叫
  function bindCompositeValidate() {
    qsa('[data-action="validate-composite"]').forEach(button => {
      if (button.dataset.bound) return;
      button.dataset.bound = '1';
      button.addEventListener('click', () => {
        const number = button.dataset.revision;
        confirmDialog(fill(messages.composite_validate_title, {number}), messages.composite_validate_body, messages.composite_validate_action, async () => {
          const url = '/api/workflows/' + path(button.dataset.workflow) + '/runs';
          const result = await api('POST', url, {purpose: 'validation', revision: Number(number), idempotencyKey: newKey()});
          $('#dialog').close();
          if (!result.ok) return toast([errorMessage(result), ...problemLines(result)].join('\n'));
          location.href = '/playground/runs/' + path(result.data.id);
        });
      });
    });
  }

  function bindPlayground() {
    if (!qs('#playground')) return;
    const text = pageText();
    qs('[data-action="create-workflow"]').addEventListener('click', () => {
      const dialog = workflowDialog(text.create_title, null, text.create_action, async () => {
        const value = name => qs('[name="' + name + '"]', dialog).value.trim();
        const result = await api('POST', '/api/workflows', {name: value('name'), description: value('description') || null, code: value('code') || null, domainId: value('domainId') || null, projectId: value('projectId') || null});
        if (!result.ok) {
          qs('.form-error', dialog).textContent = errorMessage(result);
          return;
        }
        location.href = '/playground/' + path(result.data.id);
      });
    });
    qs('[data-action="import-workflow"]').addEventListener('click', () => {
      modal(text.import_title, qs('#workflow-import-form').innerHTML, {label: text.import_action, run: async () => {
        const dialog = qs('#dialog-content');
        const error = qs('.form-error', dialog);
        let data = null;
        try {
          data = JSON.parse(qs('[name="text"]', dialog).value);
        } catch {
          data = null;
        }
        if (!data || typeof data !== 'object' || Array.isArray(data)) {
          error.textContent = text.import_invalid;
          return;
        }
        // 匯出的檔案是 {name, description, …定義}；名稱與說明另外送
        const {name, description, ...definition} = data;
        const given = qs('[name="name"]', dialog).value.trim();
        const result = await api('POST', '/api/workflows', {
          name: given || (typeof name === 'string' && name.trim()) || text.imported_name,
          description: typeof description === 'string' ? description : null,
          definition,
          projectId: qs('[name="projectId"]', dialog).value || null,
        });
        if (!result.ok) {
          error.textContent = [errorMessage(result), ...problemLines(result)].join('\n');
          return;
        }
        location.href = '/playground/' + path(result.data.id);
      }});
      const dialog = qs('#dialog-content');
      qs('[name="file"]', dialog).addEventListener('change', async event => {
        const file = event.target.files[0];
        if (file) qs('[name="text"]', dialog).value = await file.text();
      });
    });
    qsa('[data-action="run-composite"]').forEach(button => {
      button.addEventListener('click', async () => {
        busy(button, true);
        const result = await api('GET', '/api/workflows/' + path(button.dataset.workflow));
        busy(button, false);
        if (!result.ok) return toast(errorMessage(result));
        if (result.data.problems.length) return showWorkflowIssues(result.data);
        openWorkflowRun(result.data);
      });
    });
    qsa('[data-action="delete-workflow"]').forEach(button => {
      button.addEventListener('click', () => {
        confirmDialog(fill(text.delete_title, {name: button.dataset.name}), text.delete_body, text.delete_action, async () => {
          const result = await api('DELETE', '/api/workflows/' + path(button.dataset.workflow));
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    });
  }

  // DAG 畫布：座標只影響顯示，連線與資料來源決定執行依賴。
  function bindWorkflowEditor() {
    const root = qs('#workflow');
    if (!root) return;
    const text = pageText();
    const data = JSON.parse(qs('#workflow-data').textContent);
    const library = new Map(data.library.map(scene => [scene.id, scene]));
    const definition = JSON.parse(JSON.stringify(data.definition));
    const legacy = definition.mode === 'serial';
    if (legacy) {
      definition.edges = definition.nodes.slice(1).map((node, i) => ({source: definition.nodes[i].id, target: node.id}));
      definition.version = 2;
      definition.mode = 'dag';
    }
    definition.edges ||= [];
    const nodeWidth = 240, nodeHeight = 128, columnGap = 104, rowGap = 64;
    const initialLayout = definition.nodes.every((node, i) => !node.position ||
      (node.position.x === 40 + (i % 3) * 280 && node.position.y === 40 + Math.floor(i / 3) * 160));
    let previousPositions = null;
    let zoom = 1, picked = null, dragging = false, editVersion = 0, saving = false;
    let selectedSource = null, parameterPicked = null;
    const wirePending = new Set(), referencePending = new Set();
    let version = data.version;
    let selected = definition.nodes.length ? 0 : -1;
    let problems = data.problems;
    let dirty = false;
    let checkTimer = null;
    let checkSeq = 0;
    let heldPointer = null, libraryDragging = false, deferredCheck = null;
    const saveButton = qs('[data-action="workflow-save"]');
    const json = value => JSON.stringify(value);
    const hasDefault = spec => spec.default !== undefined && spec.default !== null;
    const compatible = (output, input) => output === input || (output === 'integer' && input === 'number');

    // 引用上游出參（2026-12-17，ADR 0028）：寫法和 rpa_core.references 相同。帶路徑的出參綁定與
    // 模板都在「引用上游」編輯；只有一個引用、前後沒有文字時伺服器存成路徑的寫法，保留型別。
    const referenceKey = /^[A-Za-z_][A-Za-z0-9_]*$/;
    const forbiddenKeys = new Set(['__proto__', 'prototype', 'constructor']);
    function formatReference(node, output, steps = []) {
      return node + '.' + output + steps.map(step => typeof step === 'number' ? '[' + step + ']'
        : referenceKey.test(step) ? '.' + step : '[' + JSON.stringify(step) + ']').join('');
    }
    const isReference = binding => !!binding && ('template' in binding || ('node' in binding && Array.isArray(binding.path)));
    function referenceText(binding) {
      if (!binding) return '';
      if ('template' in binding) return binding.template;
      return binding.node ? '{{' + formatReference(binding.node, binding.output, binding.path || []) + '}}' : '';
    }
    // 模板引用到的節點：引號裡的文字（{{"{{"}}）略過；寫到一半時也盡量找出來，畫依賴用
    function templateSources(template) {
      const found = [], pattern = /\{\{\s*(?:(["'])[\s\S]*?\1\s*\}\}|([a-z0-9][a-z0-9_-]{0,63})\.[A-Za-z_])/g;
      let match;
      while ((match = pattern.exec(template))) if (match[2] && !found.includes(match[2])) found.push(match[2]);
      return found;
    }
    const bindingSources = binding => !binding ? [] : 'template' in binding ? templateSources(binding.template) : binding.node ? [binding.node] : [];

    const sceneOf = node => node ? library.get(node.sceneId) || null : null;
    function revisionOf(node) {
      const scene = sceneOf(node);
      return scene ? scene.revisions.find(item => item.number === node.revision) || null : null;
    }

    function newNodeId() {
      const used = new Set(definition.nodes.map(node => node.id));
      let number = definition.nodes.length + 1;
      while (used.has('n' + number)) number += 1;
      return 'n' + number;
    }

    // 組合場景的流程（2026-11-11）：條件連線、重複次數、同時執行
    const explicitEdge = (source, target) => definition.edges.find(edge => edge.source === source && edge.target === target) || null;
    function ensureEdge(source, target) {
      let edge = explicitEdge(source, target);
      if (!edge) { edge = {source, target}; definition.edges.push(edge); }
      return edge;
    }
    function conditionOperator(when) {
      if ('equals' in when) return 'equals';
      if ('notEquals' in when) return 'notEquals';
      if ('in' in when) return 'in';
      return when.empty ? 'empty' : 'present';
    }
    const shownValue = value => typeof value === 'string' ? value : JSON.stringify(value);
    function conditionValueText(when, operator) {
      if (operator === 'in') return (when.in || []).map(shownValue).join(', ');
      if (operator === 'equals' || operator === 'notEquals') return shownValue(when[operator]);
      return '';
    }
    function parseConditionValue(raw, type) {
      const value = raw.trim();
      if (type === 'integer' && /^-?\d+$/.test(value)) return parseInt(value, 10);
      if (type === 'number' && value !== '' && !Number.isNaN(Number(value))) return Number(value);
      if (type === 'boolean' && (value === 'true' || value === 'false')) return value === 'true';
      return type === 'string' ? raw : value;
    }
    const outputType = (source, name) => new Map(revisionOf(definition.nodes.find(item => item.id === source))?.outputs || []).get(name)?.type || 'string';
    function conditionLabel(edge) {
      if (edge.otherwise) return text.edge_label_otherwise;
      if (!edge.when) return '';
      const operator = conditionOperator(edge.when);
      return fill(text['edge_label_' + operator], {output: edge.when.output, value: conditionValueText(edge.when, operator)});
    }
    function setCondition(edge, operator, values) {
      const output = edge.when?.output || '';
      if (operator === 'empty' || operator === 'present') edge.when = {output, empty: operator === 'empty'};
      else if (operator === 'in') edge.when = {output, in: values.length ? values : ['']};
      else edge.when = {output, [operator]: values.length ? values[0] : ''};
    }

    function allEdges() {
      const edges = new Map(definition.edges.map(edge => [edge.source + ':' + edge.target, edge]));
      definition.nodes.forEach(node => Object.values(node.inputs).forEach(binding => bindingSources(binding).forEach(source => {
        if (!edges.has(source + ':' + node.id)) edges.set(source + ':' + node.id, {source, target: node.id});
      })));
      return [...edges.values()];
    }

    // 最長路徑分層＋相鄰層重心排序；只產生座標，不重排定義或更動依賴。
    function layoutPositions() {
      const nodes = definition.nodes;
      const incoming = new Map(nodes.map(node => [node.id, []]));
      const outgoing = new Map(nodes.map(node => [node.id, []]));
      const edges = allEdges().filter(edge => incoming.has(edge.source) && incoming.has(edge.target));
      edges.forEach(edge => { incoming.get(edge.target).push(edge.source); outgoing.get(edge.source).push(edge.target); });
      const degree = new Map(nodes.map(node => [node.id, incoming.get(node.id).length]));
      const rank = new Map(nodes.map(node => [node.id, 0]));
      const queue = nodes.filter(node => !degree.get(node.id)).map(node => node.id);
      for (let i = 0; i < queue.length; i++) {
        const id = queue[i];
        outgoing.get(id).forEach(target => {
          rank.set(target, Math.max(rank.get(target), rank.get(id) + 1));
          degree.set(target, degree.get(target) - 1);
          if (!degree.get(target)) queue.push(target);
        });
      }
      // 無效循環仍可檢視及修正，不讓整理造成無限迴圈。
      if (queue.length !== nodes.length) return null;
      const layers = [];
      nodes.forEach(node => { (layers[rank.get(node.id)] ||= []).push(node.id); });
      const order = new Map();
      const remember = layer => layer.forEach((id, i) => order.set(id, i));
      layers.forEach(remember);
      for (let pass = 0; pass < 4; pass++) {
        const forward = pass % 2 === 0;
        const neighbors = forward ? incoming : outgoing;
        (forward ? layers : [...layers].reverse()).forEach(layer => {
          const center = id => {
            const adjacent = neighbors.get(id);
            return adjacent.length ? adjacent.reduce((sum, other) => sum + order.get(other), 0) / adjacent.length : order.get(id);
          };
          layer.sort((a, b) => center(a) - center(b) || order.get(a) - order.get(b));
          remember(layer);
        });
      }
      const longEdges = edges.filter(edge => rank.get(edge.target) - rank.get(edge.source) > 1).length;
      const top = 40 + longEdges * 16;
      const rows = Math.max(1, ...layers.map(layer => layer.length));
      const positions = new Map();
      layers.forEach((layer, column) => layer.forEach((id, row) => positions.set(id, {
        x: 40 + column * (nodeWidth + columnGap),
        y: top + ((rows - layer.length) / 2 + row) * (nodeHeight + rowGap)
      })));
      return positions;
    }

    const defaults = layoutPositions();
    definition.nodes.forEach((node, i) => {
      if (initialLayout || !node.position) node.position = defaults?.get(node.id) || {x: 40, y: 40 + i * (nodeHeight + rowGap)};
    });

    function typeBadge(kind) {
      if (!kind) return '';
      const icons = {
        dsl: '<rect x="2" y="3" width="16" height="14" rx="2"/><path d="M2 7h16M5 5h1m2 0h1"/>',
        script: '<path d="m6 5-4 5 4 5m8-10 4 5-4 5m-3-12-2 14"/>',
        browser_script: '<rect x="2" y="3" width="16" height="14" rx="2"/><path d="M2 7h16M7 9l-2 3 2 3m6-6 2 3-2 3"/>'
      };
      if (!Object.hasOwn(icons, kind)) return '';
      const label = text['type_' + kind];
      return '<span class="scene-type ' + kind + '" title="' + esc(label) + '"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' + icons[kind] + '</svg>' + esc(label) + '</span>';
    }

    function canConnect(source, target) {
      if (source === target) return false;
      const edges = allEdges();
      const seen = new Set();
      const reaches = id => {
        if (id === source) return true;
        if (seen.has(id)) return false;
        seen.add(id);
        return edges.filter(edge => edge.source === id).some(edge => reaches(edge.target));
      };
      return !reaches(target);
    }

    function connect(source, target) {
      if (!source || !target || !canConnect(source, target)) { toast(text.cycle); return false; }
      if (!definition.edges.some(edge => edge.source === source && edge.target === target)) definition.edges.push({source, target});
      selected = definition.nodes.findIndex(node => node.id === target);
      selectedSource = source;
      picked = null;
      qs('#canvas-hint').textContent = text.canvas_hint;
      changed();
      return true;
    }

    function resetInputs(node) {
      node.inputs = Object.fromEntries((revisionOf(node)?.inputs || []).map(([name]) => [name, {auto: true}]));
    }

    function autoSource(node, name, spec) {
      return definition.nodes.filter(upstream => allEdges().some(edge => edge.source === upstream.id && edge.target === node.id))
        .filter(upstream => (revisionOf(upstream)?.outputs || []).some(([key, out]) => key === name && compatible(out.type, spec.type)));
    }

    // 檔案值給人看的寫法：網頁看到的檔名，或附件、路徑
    function fileText(value) {
      const items = Array.isArray(value) ? value : [value];
      return items.map(item => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') return item.name || item.attachment || item.path || item.file || json(item);
        return json(item);
      }).join(messages.list_separator);
    }

    function bindingText(node, name, spec) {
      const binding = node.inputs[name];
      if (binding?.auto) {
        const sources = autoSource(node, name, spec);
        if (sources.length > 1) return fill(text.auto_ambiguous, {name});
        if (sources.length === 1) return fill(text.binding_output, {name, node: sources[0].id, output: name});
        return fill(hasDefault(spec) ? text.binding_default : text.binding_missing, {name, value: json(spec.default)});
      }
      if (binding && 'value' in binding) return fill(text.binding_value, {name, value: spec.type === 'file' ? fileText(binding.value) : json(binding.value)});
      if (binding && 'template' in binding) return fill(text.binding_template, {name, template: binding.template});
      if (binding?.path) return fill(text.binding_output, {name, node: binding.node, output: formatReference(binding.node, binding.output, binding.path).slice(binding.node.length + 1)});
      if (binding) return fill(text.binding_output, {name, node: binding.node, output: binding.output});
      if (hasDefault(spec)) return fill(text.binding_default, {name, value: json(spec.default)});
      return fill(text.binding_missing, {name});
    }

    function renderLibrary() {
      const words = qs('#library-search').value.trim().toLowerCase();
      const scenes = data.library.filter(scene => !scene.archived && scene.revisions.length)
        .sort((a, b) => (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0) || a.id.localeCompare(b.id));
      const counts = new Map(), ordinals = new Map();
      scenes.forEach(scene => {
        const key = scene.domainId || '';
        counts.set(key, (counts.get(key) || 0) + 1);
        ordinals.set(scene.id, counts.get(key));
      });
      const shown = scenes.filter(scene => {
        const haystack = [scene.id, scene.name, scene.domainName || '', scene.category || ''].join(' ').toLowerCase();
        return !words || haystack.includes(words);
      });
      const groups = new Map();
      shown.forEach(scene => {
        const key = scene.domainId || '';
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(scene);
      });
      const list = qs('#library-list');
      if (!shown.length) {
        list.innerHTML = '<div class="empty">' + esc(scenes.length ? text.no_match : text.library_empty) + '</div>';
        return;
      }
      list.innerHTML = [...groups.values()].map(items => '<h3 class="library-group">' + esc(items[0].domainName || text.no_domain) + '</h3>' + items.map(scene => {
        const number = scene.publishedRevision || scene.revisions[0].number;
        const revision = scene.revisions.find(item => item.number === number);
        return '<button type="button" class="library-item" draggable="true" title="' + esc(text.library_hint) + '" data-add="' + esc(scene.id) + '">' +
          '<span class="scene-card-corners"><span class="scene-ordinal" title="' + esc(text.creation_order) + '">' + ordinals.get(scene.id) + '</span>' + typeBadge(revision?.displayKind) + '</span>' +
          '<strong title="' + esc(scene.name) + '">' + esc(scene.name) + '</strong><span class="library-code mono" title="' + esc(scene.id) + '">' + esc(scene.id) + '</span>' +
          '<small>' + esc(fill(text.add, {number})) + '</small></button>';
      }).join('')).join('');
    }

    function scale() {
      const stage = qs('#flow-stage');
      const width = Math.max(320, ...definition.nodes.map(node => node.position.x + nodeWidth + 64));
      const height = Math.max(240, ...definition.nodes.map(node => node.position.y + nodeHeight + 64));
      stage.style.width = width + 'px'; stage.style.height = height + 'px';
      stage.style.transform = 'scale(' + zoom + ')';
      qs('#canvas-spacer').style.width = width * zoom + 'px';
      qs('#canvas-spacer').style.height = height * zoom + 'px';
      qs('#canvas-scale').textContent = Math.round(zoom * 100) + '%';
    }

    function drawEdges() {
      const stage = qs('#flow-stage');
      const nodes = new Map(definition.nodes.map(node => [node.id, node]));
      const routes = new Map(), middles = new Map();
      let detour = 0;
      qsa('[data-edge-line]', stage).forEach(line => {
        const a = nodes.get(line.dataset.source), b = nodes.get(line.dataset.target);
        if (!a || !b) return;
        const key = a.id + ':' + b.id;
        if (!routes.has(key)) {
          const x = a.position.x + nodeWidth, y = a.position.y + nodeHeight / 2, xx = b.position.x, yy = b.position.y + nodeHeight / 2;
          let points;
          if (xx > x && xx - x <= columnGap + 1) {
            const middle = (x + xx) / 2;
            points = [[x, y], [middle, y], [middle, yy], [xx, yy]];
            middles.set(key, [middle, (y + yy) / 2 - 8]);
          } else {
            // 跨層與人工反向連線走節點上方；各自獨立走線，避開中間卡片。
            const top = Math.max(12, Math.min(...definition.nodes.map(node => node.position.y)) - 24 - detour++ * 16);
            points = [[x, y], [x + 28, y], [x + 28, top], [xx - 28, top], [xx - 28, yy], [xx, yy]];
            middles.set(key, [(x + xx) / 2, top - 6]);
          }
          let d = 'M ' + points[0].join(' ');
          for (let i = 1; i < points.length - 1; i++) {
            const [px, py] = points[i - 1], [cx, cy] = points[i], [nx, ny] = points[i + 1];
            const before = Math.hypot(cx - px, cy - py), after = Math.hypot(nx - cx, ny - cy);
            const radius = Math.min(8, before / 2, after / 2);
            if (!radius) { d += ` L ${cx} ${cy}`; continue; }
            d += ` L ${cx + (px - cx) * radius / before} ${cy + (py - cy) * radius / before} Q ${cx} ${cy} ${cx + (nx - cx) * radius / after} ${cy + (ny - cy) * radius / after}`;
          }
          routes.set(key, d + ' L ' + points[points.length - 1].join(' '));
        }
        line.setAttribute('d', routes.get(key));
      });
      qsa('[data-edge-label]', stage).forEach(label => {
        const middle = middles.get(label.dataset.source + ':' + label.dataset.target);
        if (middle) { label.setAttribute('x', middle[0]); label.setAttribute('y', middle[1]); }
      });
    }

    function renderBoard() {
      if (dragging) return;
      const stage = qs('#flow-stage');
      const edges = allEdges().map(edge => {
        const attrs = ' data-edge-line data-source="' + esc(edge.source) + '" data-target="' + esc(edge.target) + '"';
        const related = edge.source === definition.nodes[selected]?.id || edge.target === definition.nodes[selected]?.id;
        const explicit = explicitEdge(edge.source, edge.target), label = explicit ? conditionLabel(explicit) : '';
        return (label ? '<text class="dag-edge-label" data-edge-label data-source="' + esc(edge.source) + '" data-target="' + esc(edge.target) + '" text-anchor="middle">' + esc(label) + '</text>' : '') +
          '<path class="dag-edge' + (label ? ' is-conditional' : '') + (related ? ' is-related' : '') + (edge.source === selectedSource && edge.target === definition.nodes[selected]?.id ? ' is-selected' : '') + '"' + attrs + ' marker-end="url(#dag-arrow' + (related ? '-active' : '') + ')"/>' +
          '<path class="dag-edge-hit"' + attrs + ' data-edge tabindex="0" role="button" aria-label="' + esc(fill(text.edge_label, edge)) + '"/>';
      }).join('');
      stage.innerHTML = '<svg class="dag-links"><defs>' + ['', '-active'].map(suffix => '<marker id="dag-arrow' + suffix + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="' + (suffix ? 'var(--blue)' : '#91a7bf') + '"/></marker>').join('') + '</defs>' + edges + '</svg>' +
        (!definition.nodes.length ? '<div class="empty">' + esc(text.board_empty) + '</div>' : '') +
        definition.nodes.map((node, index) => {
          const revision = revisionOf(node), scene = sceneOf(node);
          const title = revision ? revision.name : (scene ? scene.name : node.sceneId);
          const count = problems.filter(item => item.node === node.id).length;
          return '<div class="flow-node' + (index === selected ? ' selected' : '') + (count ? ' has-problems' : '') + '" data-index="' + index + '" data-node="' + esc(node.id) + '" role="button" tabindex="0" aria-pressed="' + (index === selected) + '" style="left:' + node.position.x + 'px;top:' + node.position.y + 'px">' +
            '<span class="flow-node-head">' + typeBadge(revision?.displayKind) + '<span class="muted">v' + node.revision + '</span>' + (node.repeat > 1 ? '<span class="flow-node-repeat" title="' + esc(fill(text.repeat_badge, {count: node.repeat})) + '">×' + node.repeat + '</span>' : '') + '</span>' +
            '<strong title="' + esc(title) + '">' + esc(title) + '</strong><span class="flow-node-code mono" title="' + esc(node.sceneId) + '">' + esc(node.sceneId) + '</span><small title="' + esc(node.id) + '">' + esc(node.id) + (count ? ' · ' + esc(fill(text.problem_count, {count})) : '') + '</small>' +
            '<button class="dag-port in" data-in="' + esc(node.id) + '" aria-label="' + esc(fill(text.connect_to, {node: node.id})) + '"></button>' +
            '<button class="dag-port out" data-out="' + esc(node.id) + '" aria-label="' + esc(fill(text.connect_from, {node: node.id})) + '"></button></div>';
        }).join('');
      scale(); drawEdges();
    }

    function sourceOf(node, name, spec) {
      const binding = node.inputs[name];
      if (!binding) return hasDefault(spec) ? 'default' : '';
      if (isReference(binding)) return 'reference';
      return binding.auto ? 'auto' : 'value' in binding ? 'value' : 'out:' + binding.node + ':' + binding.output;
    }

    function valueField(name, spec, binding) {
      const current = binding && 'value' in binding ? binding.value : '';
      const attrs = ' data-value="' + esc(name) + '" aria-label="' + esc(fill(text.value_label, {name})) + '"';
      if (spec.type === 'file') {
        // 檔案入參（M7c）的固定值：選檔上傳到伺服器，或寫這個場景版本的附件 files/檔名
        const accept = Array.isArray(spec.accept) ? ' accept="' + esc(spec.accept.join(',')) + '"' : '';
        return '<label class="button">' + esc(spec.multiple ? text.file_choose_multiple : text.file_choose) +
          '<input class="visually-hidden" type="file" data-node-file="' + esc(name) + '"' + (spec.multiple ? ' multiple' : '') + accept + '></label>' +
          '<input type="text"' + attrs + ' placeholder="files/…" value="' + esc(typeof current === 'string' ? current : '') + '">';
      }
      if (spec.type === 'boolean') {
        const values = [true, false];
        return '<select' + attrs + '>' + values.map((value, index) =>
          '<option value="' + index + '"' + (json(value) === json(current) ? ' selected' : '') + '>' + esc(json(value)) + '</option>').join('') + '</select>';
      }
      if (spec.type === 'array' || spec.type === 'object') {
        const shown = current === '' ? '' : typeof current === 'string' ? current : JSON.stringify(current);
        return '<input type="text" class="mono"' + attrs + ' placeholder="' + (spec.type === 'array' ? '[…]' : '{…}') +
          '" value="' + esc(shown) + '">';
      }
      // 數字與枚舉也能填動態值；普通數字在 input 事件中按契約轉型。
      const listId = 'fixed-options-' + name;
      const options = Array.isArray(spec.enum) ? '<datalist id="' + esc(listId) + '">' +
        spec.enum.map(value => '<option value="' + esc(String(value)) + '"></option>').join('') + '</datalist>' : '';
      return '<input type="text"' + attrs + (options ? ' list="' + esc(listId) + '"' : '') +
        ' value="' + esc(current === '' ? '' : String(current)) + '">' + options;
    }

    function inputRow(node, name, spec) {
      const binding = node.inputs[name], current = sourceOf(node, name, spec);
      const mode = referencePending.has(node.id + ':' + name) ? 'reference' : current.startsWith('out:') ? 'wire' : current || 'default';
      const choosingWire = mode === 'wire' || wirePending.has(node.id + ':' + name);
      const option = (value, label, disabled = false) => '<option value="' + esc(value) + '"' + (value === current ? ' selected' : '') + (disabled ? ' disabled' : '') + '>' + esc(label) + '</option>';
      let options = '<option value="">' + esc(text.pick_output) + '</option>', found = !current.startsWith('out:');
      definition.nodes.filter(upstream => canConnect(upstream.id, node.id)).forEach(upstream => {
        (revisionOf(upstream)?.outputs || []).forEach(([output, outSpec]) => {
          const value = 'out:' + upstream.id + ':' + output;
          found ||= value === current;
          options += option(value, fill(text.source_output, {node: upstream.id, scene: upstream.sceneId, output, type: outSpec.type}), !compatible(outSpec.type, spec.type));
        });
      });
      if (!found) options += option(current, fill(text.source_broken, {node: binding.node, output: binding.output}));
      const required = hasDefault(spec) ? '' : ' <span class="required-mark" title="' + esc(text.required) + '">*</span>';
      return '<div class="input-source" data-input="' + esc(name) + '">' +
        '<div class="input-name"><button type="button" class="parameter-port in" data-input-port="' + esc(name) + '" aria-label="' + esc(fill(text.bind_input, {name})) + '"></button><code>' + esc(name) + '</code>' + required + '<span class="cell-sub">' + esc(spec.type) + (spec.description ? ' · ' + esc(spec.description) : '') + '</span></div>' +
        '<div class="binding-method"><div class="binding-modes" role="group" aria-label="' + esc(fill(text.field_source, {name})) + '">' +
        ['auto', 'default', 'value', 'reference', 'wire'].map(key => '<button type="button" data-mode="' + key + '" data-name="' + esc(name) + '" aria-pressed="' + (mode === key) + '"' + (mode === key ? ' class="active"' : '') + '>' + esc(text['mode_' + key]) + '</button>').join('') + '</div>' +
        (choosingWire ? '<select data-source="' + esc(name) + '" aria-label="' + esc(fill(text.field_source, {name})) + '">' + options + '</select>' : '') + '</div>' +
        '<div class="binding-value">' + (current === 'value' ? valueField(name, spec, binding) : '') + '<span class="binding-summary">' + esc(bindingText(node, name, spec)) + '</span>' + (binding?.node && binding.node !== selectedSource ? '<button class="text-btn" data-view-source="' + esc(binding.node) + '">' + esc(text.show_source) + '</button>' : '') + '</div>' +
        (mode === 'reference' ? referenceEditor(node, name) : '') + '</div>';
    }

    // 「引用上游」：輸入框（可以手寫）、依節點與欄位展開的上游出參（有樣例時顯示值）、解析預覽
    const sampleCache = new Map(), sampleChoice = new Map();
    let previewTimer = null, previewSeq = 0, previewResult = null;
    const sampleKey = node => node.sceneId + '@' + node.revision;
    const referenceSources = node => definition.nodes.filter(upstream => upstream.id !== node.id && canConnect(upstream.id, node.id));
    function chosenSample(upstream) {
      const samples = sampleCache.get(sampleKey(upstream)) || [];
      return samples.find(item => item.id === sampleChoice.get(upstream.id)) || samples[0] || null;
    }
    function referenceEditor(node, name) {
      return '<div class="reference-editor" data-reference-editor="' + esc(name) + '">' +
        '<label class="reference-field">' + esc(fill(text.reference_label, {name})) +
        '<input type="text" class="mono" data-reference="' + esc(name) + '" spellcheck="false" autocomplete="off" placeholder="' + esc(text.reference_placeholder) + '" value="' + esc(referenceText(node.inputs[name])) + '"></label>' +
        '<p class="cell-sub">' + esc(text.reference_hint) + '</p>' +
        '<div class="reference-picker" data-reference-picker="' + esc(name) + '">' + referencePicker(node, name) + '</div>' +
        '<div class="reference-preview" data-reference-preview="' + esc(name) + '" role="status" aria-live="polite">' + previewHtml(node, name) + '</div></div>';
    }
    function sampleValueText(value) {
      if (value === null) return 'null';
      if (Array.isArray(value)) return fill(text.reference_items, {count: value.length});
      if (typeof value === 'object') return fill(text.reference_fields, {count: Object.keys(value).length});
      const shown = typeof value === 'string' ? value : JSON.stringify(value);
      return shown.length > 60 ? shown.slice(0, 60) + '…' : shown;
    }
    function referenceItem(name, nodeId, output, steps, type, sample, depth) {
      const reference = formatReference(nodeId, output, steps);
      const token = '{{' + reference + '}}';
      let html = '<li><button type="button" class="reference-item" data-insert="' + esc(token) + '" data-insert-for="' + esc(name) + '" aria-label="' + esc(fill(text.reference_insert, {reference})) + '">' +
        '<code>' + esc(steps.length ? reference.slice(nodeId.length + 1) : output) + '</code>' + (type ? '<span class="cell-sub">' + esc(type) + '</span>' : '') +
        (sample ? '<span class="reference-value">' + esc(sampleValueText(sample.value)) + '</span>' : '') + '</button>';
      const value = sample?.value;
      if (sample && value !== null && typeof value === 'object' && depth < 4) {
        const entries = Array.isArray(value) ? value.map((item, index) => [index, item])
          : Object.keys(value).filter(key => Object.hasOwn(value, key) && key && !forbiddenKeys.has(key)).map(key => [key, value[key]]);
        const limit = Array.isArray(value) ? 20 : 30;
        html += '<ul>' + entries.slice(0, limit).map(([step, item]) => referenceItem(name, nodeId, output, [...steps, step], '', {value: item}, depth + 1)).join('') +
          (entries.length > limit ? '<li class="cell-sub">' + esc(fill(text.reference_more, {count: entries.length - limit})) + '</li>' : '') + '</ul>';
      }
      return html + '</li>';
    }
    function referencePicker(node, name) {
      const sources = referenceSources(node);
      if (!sources.length) return '<p class="muted">' + esc(text.reference_no_upstream) + '</p>';
      return sources.map(upstream => {
        const samples = sampleCache.get(sampleKey(upstream)), chosen = chosenSample(upstream);
        const outputs = revisionOf(upstream)?.outputs || [];
        const picker = samples === undefined ? '<span class="cell-sub">' + esc(text.reference_loading) + '</span>'
          : !samples.length ? '<span class="badge">' + esc(text.reference_no_sample) + '</span>'
          : '<select data-reference-sample="' + esc(upstream.id) + '" aria-label="' + esc(fill(text.reference_sample_label, {node: upstream.id})) + '">' +
            samples.map((sample, index) => '<option value="' + esc(sample.id) + '"' + (sample.id === chosen?.id ? ' selected' : '') + '>' +
              esc(fill(text.reference_sample, {number: index + 1, time: sample.finishedAt ? new Date(sample.finishedAt).toLocaleString(document.documentElement.lang) : '—'})) + '</option>').join('') + '</select>';
        const rows = outputs.map(([output, outSpec]) => referenceItem(name, upstream.id, output, [], outSpec.type,
          chosen && Object.hasOwn(chosen.output || {}, output) ? {value: chosen.output[output]} : null, 0)).join('');
        return '<div class="reference-source" data-reference-source="' + esc(upstream.id) + '"><div class="reference-source-head"><strong class="mono">' + esc(upstream.id) + '</strong><span class="cell-sub">' + esc(revisionOf(upstream)?.name || upstream.sceneId) + '</span>' + picker + '</div>' +
          '<ul class="reference-tree">' + (rows || '<li class="muted">' + esc(text.no_outputs) + '</li>') + '</ul></div>';
      }).join('');
    }
    function previewHtml(node, name) {
      const binding = node.inputs[name];
      if (!binding || !('template' in binding || binding.node)) return '<span class="muted">' + esc(text.reference_empty) + '</span>';
      if (!previewResult || previewResult.node !== node.id) return '<span class="muted">' + esc(text.reference_previewing) + '</span>';
      if (previewResult.error) return '<span class="text-danger">' + esc(previewResult.error) + '</span>';
      const item = previewResult.inputs?.[name];
      if (!item) return '<span class="muted">' + esc(text.reference_previewing) + '</span>';
      if (item.status === 'noSample') return '<span class="muted">' + esc(fill(text.reference_no_sample_preview, {nodes: item.nodes.join(messages.list_separator)})) + '</span>';
      if (item.status === 'problem') return '<span class="text-danger">' + esc(item.message) + '</span>';
      const value = typeof item.value === 'string' ? item.value : JSON.stringify(item.value);
      return '<span class="muted">' + esc(text.reference_preview) + '</span> <code class="reference-result">' + esc(value) + '</code>';
    }
    function renderReferencePickers() {
      const node = definition.nodes[selected];
      if (!node) return;
      qsa('[data-reference-picker]').forEach(box => { box.innerHTML = referencePicker(node, box.dataset.referencePicker); });
    }
    function renderPreviews() {
      const node = definition.nodes[selected];
      if (!node) return;
      qsa('[data-reference-preview]').forEach(box => { box.innerHTML = previewHtml(node, box.dataset.referencePreview); });
    }
    // 樣例：上游那個場景版本最近幾次通過的執行（只有看得到的）；存檔的定義不含樣例
    async function loadSamples(upstream) {
      const key = sampleKey(upstream);
      if (sampleCache.has(key)) return;
      sampleCache.set(key, undefined);
      const result = await api('GET', '/api/scenes/' + path(upstream.sceneId) + '/revisions/' + upstream.revision + '/samples');
      sampleCache.set(key, result.ok ? result.data.samples : []);
      renderReferencePickers();
      schedulePreview();
    }
    function schedulePreview() {
      clearTimeout(previewTimer);
      const node = definition.nodes[selected];
      if (!node || !qs('[data-reference-preview]')) return;
      previewTimer = setTimeout(async () => {
        const sequence = ++previewSeq;
        const samples = {};
        referenceSources(node).forEach(upstream => { const chosen = chosenSample(upstream); if (chosen) samples[upstream.id] = chosen.id; });
        const result = await api('POST', '/api/workflows/preview', {definition, node: node.id, samples});
        if (sequence !== previewSeq) return;
        previewResult = result.ok ? result.data : {node: node.id, error: errorMessage(result)};
        renderPreviews();
      }, 300);
    }
    function refreshReferences(node) {
      if (!node || !qs('[data-reference-editor]')) return;
      referenceSources(node).forEach(upstream => { loadSamples(upstream); });
      schedulePreview();
    }
    function insertReference(name, token) {
      const node = definition.nodes[selected], field = qsa('[data-reference]').find(el => el.dataset.reference === name);
      if (!node || !field) return;
      const start = field.selectionStart ?? field.value.length, end = field.selectionEnd ?? start;
      field.value = field.value.slice(0, start) + token + field.value.slice(end);
      field.focus();
      field.setSelectionRange(start + token.length, start + token.length);
      updateReference(node, name, field.value);
    }
    function updateReference(node, name, value) {
      referencePending.add(node.id + ':' + name);
      let linked = false;
      if (value === '') delete node.inputs[name];
      else {
        node.inputs[name] = {template: value};
        // 和參數連線相同：引用到的上游畫成一條連線
        templateSources(value).forEach(source => {
          if (definition.nodes.some(item => item.id === source) && source !== node.id && canConnect(source, node.id) &&
            !definition.edges.some(edge => edge.source === source && edge.target === node.id)) {
            definition.edges.push({source, target: node.id});
            linked = true;
          }
        });
      }
      changed({settings: false});
      // 新連上的上游要出現在左邊的出參欄；只重畫出參欄，輸入框保持游標
      if (linked) renderParameters(node);
      schedulePreview();
    }

    function renderParameters(node) {
      parameterPicked = null;
      qs('#parameter-hint').textContent = text.parameter_hint;
      const sources = node ? definition.nodes.filter(upstream => allEdges().some(edge => edge.source === upstream.id && edge.target === node.id)) : [];
      if (!sources.some(upstream => upstream.id === selectedSource)) selectedSource = sources[0]?.id || null;
      const upstream = sources.find(item => item.id === selectedSource);
      qs('#parameter-node').textContent = node ? (upstream ? upstream.id + ' · ' + upstream.sceneId + ' → ' : '') + node.id + ' · ' + node.sceneId : '';
      const contractButton = (item, kind) => '<button type="button" class="text-btn" data-inspect-contract="' + kind + '" data-inspect-node="' + esc(item.id) + '">' + esc(text['inspect_' + kind]) + ' v' + item.revision + '</button>';
      qs('#parameter-source').innerHTML = upstream ? '<label class="source-picker">' + esc(text.outputs) + '<select data-parameter-source aria-label="' + esc(text.parameter_source) + '">' + sources.map(item => '<option value="' + esc(item.id) + '"' + (item.id === selectedSource ? ' selected' : '') + '>' + esc(item.id + ' · ' + item.sceneId) + '</option>').join('') + '</select></label>' + contractButton(upstream, 'outputs') : esc(text.outputs);
      qs('#parameter-target').innerHTML = node ? esc(node.id + ' · ' + text.inputs) + ' ' + contractButton(node, 'inputs') : esc(text.inputs);
      const outputs = upstream ? revisionOf(upstream)?.outputs || [] : [];
      qs('#node-outputs').innerHTML = outputs.length ? outputs.map(([name, spec]) => '<div class="parameter-output"><div><code>' + esc(name) + '</code><button type="button" class="parameter-port out" data-output-port="' + esc(name) + '" aria-label="' + esc(fill(text.bind_output, {name})) + '"></button></div><span class="cell-sub">' + esc(spec.type) + (spec.description ? ' · ' + esc(spec.description) : '') + '</span></div>').join('') : '<p class="muted parameter-empty">' + esc(upstream ? text.no_outputs : text.no_upstream) + '</p>';
      requestAnimationFrame(drawParameterWires);
    }

    function drawParameterWires(pointer) {
      const grid = qs('#parameter-grid'), svg = qs('#parameter-wires'), node = definition.nodes[selected];
      if (!node) { svg.innerHTML = ''; return; }
      const bounds = grid.getBoundingClientRect();
      const point = el => { const rect = el.getBoundingClientRect(); return {x: rect.left + rect.width / 2 - bounds.left, y: rect.top + rect.height / 2 - bounds.top}; };
      const curve = (a, b, extra = '') => '<path ' + extra + ' d="M ' + a.x + ' ' + a.y + ' C ' + (a.x + 32) + ' ' + a.y + ', ' + (b.x - 32) + ' ' + b.y + ', ' + b.x + ' ' + b.y + '"/>';
      const outputPort = name => qsa('[data-output-port]').find(el => el.dataset.outputPort === name);
      let html = '';
      (revisionOf(node)?.inputs || []).forEach(([name, spec]) => {
        const binding = node.inputs[name];
        const sources = binding?.auto ? autoSource(node, name, spec) : [];
        const from = binding?.node || (sources.length === 1 ? sources[0].id : null);
        if (from !== selectedSource) return;
        const out = outputPort(binding?.output || name), input = qsa('[data-input-port]').find(el => el.dataset.inputPort === name);
        if (out && input) html += curve(point(out), point(input), 'data-parameter-wire="' + esc(name) + '"');
      });
      if (parameterPicked && pointer) {
        const out = outputPort(parameterPicked);
        if (out) html += curve(point(out), {x: pointer.x - bounds.left, y: pointer.y - bounds.top}, 'class="is-pending"');
      }
      svg.setAttribute('width', grid.scrollWidth); svg.setAttribute('height', grid.clientHeight); svg.innerHTML = html;
    }

    function bindParameter(output, input) {
      const node = definition.nodes[selected], upstream = definition.nodes.find(item => item.id === selectedSource);
      const outSpec = new Map(revisionOf(upstream)?.outputs || []).get(output);
      const inSpec = new Map(revisionOf(node)?.inputs || []).get(input);
      if (!outSpec || !inSpec || !compatible(outSpec.type, inSpec.type)) { toast(text.incompatible); return; }
      if (!canConnect(upstream.id, node.id)) { toast(text.cycle); return; }
      if (!definition.edges.some(edge => edge.source === upstream.id && edge.target === node.id)) definition.edges.push({source: upstream.id, target: node.id});
      node.inputs[input] = {node: upstream.id, output};
      wirePending.delete(node.id + ':' + input);
      referencePending.delete(node.id + ':' + input);
      changed();
    }

    function renderSettings() {
      const box = qs('#node-settings'), inputsBox = qs('#node-inputs');
      const node = definition.nodes[selected];
      renderParameters(node);
      if (!node) {
        box.innerHTML = '<p class="muted">' + esc(text.settings_empty) + '</p>';
        inputsBox.innerHTML = box.innerHTML;
        return;
      }
      const scene = sceneOf(node);
      const revision = revisionOf(node);
      const options = (scene ? scene.revisions : [{number: node.revision}]).map(item => {
        const label = scene && item.number === scene.publishedRevision ? text.revision_current : text.revision_option;
        return '<option value="' + item.number + '"' + (item.number === node.revision ? ' selected' : '') + '>' + esc(fill(label, {number: item.number})) + '</option>';
      });
      if (scene && !scene.revisions.some(item => item.number === node.revision)) {
        options.push('<option value="' + node.revision + '" selected>' + esc(fill(text.revision_option, {number: node.revision})) + '</option>');
      }
      let html = '<div class="stack">';
      html += '<div><span class="tag mono">' + esc(node.id) + '</span> <a href="/scenes/' + path(node.sceneId) + '">' + esc(node.sceneId) + '</a>' +
        (revision ? '<span class="cell-sub">' + esc(revision.name) + '</span>' : '') +
        (scene && scene.archived ? ' <span class="badge amber">' + esc(text.archived) + '</span>' : '') + '</div>';
      html += '<label class="field">' + esc(text.revision) + '<select data-field="revision">' + options.join('') + '</select></label>';
      if (scene && scene.publishedRevision && scene.publishedRevision !== node.revision) {
        html += '<p class="cell-sub">' + esc(fill(text.newer_revision, {number: scene.publishedRevision, current: node.revision})) + '</p>';
      }
      if (revision && revision.role) html += '<p class="cell-sub">' + esc(fill(text.role, {role: revision.role})) + '</p>';
      html += '<label class="field">' + esc(text.repeat) + '<input type="number" min="1" max="20" step="1" data-field="repeat" value="' + (node.repeat || 1) + '"></label>' +
        '<p class="cell-sub">' + esc(text.repeat_hint) + '</p>';
      inputsBox.innerHTML = !revision ? '<p class="muted">' + esc(text.no_contract) + '</p>'
        : !revision.inputs.length ? '<p class="muted">' + esc(text.no_inputs) + '</p>'
        : revision.inputs.map(([name, spec]) => inputRow(node, name, spec)).join('');
      if (revision) {
        html += '<h3 class="section-title">' + esc(text.outputs) + '</h3>';
        html += revision.outputs.length
          ? '<ul class="io-list">' + revision.outputs.map(([name, spec]) => '<li><code>' + esc(name) + '</code> <span class="muted">' + esc(spec.type) + '</span></li>').join('') + '</ul>'
          : '<p class="muted">' + esc(text.no_outputs) + '</p>';
      }
      const candidates = definition.nodes.filter(upstream => canConnect(upstream.id, node.id) && !allEdges().some(edge => edge.source === upstream.id && edge.target === node.id));
      html += '<h3 class="section-title">' + esc(text.dependencies) + '</h3><label class="field">' + esc(text.connect_source) + '<select data-connect-source>' + candidates.map(upstream => '<option value="' + esc(upstream.id) + '">' + esc(upstream.id + ' · ' + upstream.sceneId) + '</option>').join('') + '</select></label>' +
        '<button class="button" data-connect' + (!candidates.length ? ' disabled' : '') + '>' + esc(text.connect) + '</button>';
      html += allEdges().filter(edge => edge.target === node.id).map(edge => edgeRow(edge)).join('');
      html += '<p class="cell-sub">' + esc(text.unlink_hint) + '</p><button type="button" class="button danger" data-remove>' + esc(text.remove) + '</button>';
      box.innerHTML = html + '</div>';
      renderFieldProblems();
      refreshReferences(node);
    }

    function edgeRow(edge) {
      const explicit = explicitEdge(edge.source, edge.target);
      const when = explicit?.when, kind = when ? 'when' : explicit?.otherwise ? 'otherwise' : 'always';
      const source = esc(edge.source);
      let html = '<div class="edge-row" data-edge-row="' + source + '"><code>' + source + ' → ' + esc(edge.target) + '</code><button class="text-btn" data-unlink="' + source + '">' + esc(text.unlink) + '</button></div>' +
        '<label class="field edge-condition-kind">' + esc(text.edge_condition) + '<select data-edge-kind="' + source + '">' +
        ['always', 'when', 'otherwise'].map(value => '<option value="' + value + '"' + (value === kind ? ' selected' : '') + '>' + esc(text['edge_' + value]) + '</option>').join('') + '</select></label>';
      if (when) {
        const outputs = revisionOf(definition.nodes.find(item => item.id === edge.source))?.outputs || [];
        const operator = conditionOperator(when);
        const known = outputs.some(([name]) => name === when.output);
        html += '<div class="edge-condition">' +
          '<select data-edge-output="' + source + '" aria-label="' + esc(text.edge_output) + '">' +
          (known ? '' : '<option value="' + esc(when.output) + '" selected>' + esc(when.output || '—') + '</option>') +
          outputs.map(([name, spec]) => '<option value="' + esc(name) + '"' + (name === when.output ? ' selected' : '') + '>' + esc(name + ' (' + spec.type + ')') + '</option>').join('') + '</select>' +
          '<select data-edge-operator="' + source + '" aria-label="' + esc(text.edge_operator) + '">' +
          ['equals', 'notEquals', 'in', 'empty', 'present'].map(value => '<option value="' + value + '"' + (value === operator ? ' selected' : '') + '>' + esc(text['edge_op_' + value]) + '</option>').join('') + '</select>' +
          (operator === 'empty' || operator === 'present' ? '' : '<input type="text" data-edge-value="' + source + '" aria-label="' + esc(text.edge_value) + '" placeholder="' + esc(operator === 'in' ? text.edge_value_list : text.edge_value_one) + '" value="' + esc(conditionValueText(when, operator)) + '">') +
          '</div>';
      }
      return html;
    }

    function renderFieldProblems() {
      const node = definition.nodes[selected];
      qsa('#node-inputs [data-input]').forEach((row, index) => {
        const items = problems.filter(item => item.node === node?.id && item.input === row.dataset.input);
        row.classList.toggle('has-problems', items.length > 0);
        qs('.input-problems', row)?.remove();
        qsa('input, select, [data-mode]', row).forEach(field => {
          field.setAttribute('aria-invalid', String(items.length > 0));
          field.removeAttribute('aria-describedby');
          if (items.length) field.setAttribute('aria-describedby', 'input-problems-' + index);
        });
        if (items.length) {
          const hint = document.createElement('div');
          hint.id = 'input-problems-' + index;
          hint.className = 'input-problems';
          hint.textContent = items.map(item => item.message).join(messages.list_separator);
          row.appendChild(hint);
        }
      });
    }

    function focusProblem(item) {
      selected = definition.nodes.findIndex(node => node.id === item.node);
      if (selected < 0) return;
      render();
      const card = qsa('[data-node]', qs('#flow-stage')).find(el => el.dataset.node === item.node);
      card?.scrollIntoView({block: 'nearest', inline: 'nearest'});
      const row = qsa('#node-inputs [data-input]').find(el => el.dataset.input === item.input);
      const field = row && qs('[data-mode].active', row);
      (row || card)?.scrollIntoView({block: 'nearest', inline: 'nearest'});
      (field || card)?.focus({preventScroll: true});
    }

    function renderProblems() {
      const panel = qs('#workflow-problems');
      qs('.count', panel).textContent = problems.length;
      qs('ul', panel).innerHTML = workflowIssues(problems, definition, data.id, true);
      bindIssueLocations(panel, problems, focusProblem);
      renderFieldProblems();
      panel.hidden = problems.length === 0;
    }

    function render({settings = true} = {}) {
      if (settings) renderSettings();
      else {
        const node = definition.nodes[selected];
        if (node) qsa('#node-inputs [data-input]').forEach(row => {
          const name = row.dataset.input, spec = new Map(revisionOf(node)?.inputs || []).get(name);
          if (spec) qs('.binding-summary', row).textContent = bindingText(node, name, spec);
        });
      }
      renderBoard();
      renderProblems();
      requestAnimationFrame(drawParameterWires);
      rememberCanvas();
      saveButton.disabled = !dirty || saving;
      saveButton.title = dirty ? text.unsaved : '';
      qs('#workflow-save-state').textContent = saving ? text.saving : dirty ? text.unsaved : text.saved;
      qs('#parameter-save-state').textContent = qs('#workflow-save-state').textContent;
    }

    // 校驗回覆不能在拖曳途中收起問題列、移動畫布或替換節點。
    function applyCheck(sequence, result) {
      if (sequence !== checkSeq) return;
      if (heldPointer !== null || libraryDragging) { deferredCheck = {sequence, result}; return; }
      if (!result.ok) {
        qs('#workflow-save-state').textContent = fill(text.check_failed, {reason: errorMessage(result)});
        return;
      }
      problems = result.data.problems;
      render({settings: false});
    }
    function finishGesture() {
      // 等 pointerup／drop 的既有處理完成；若有新修改，checkSeq 會淘汰舊回覆。
      setTimeout(() => {
        if (heldPointer !== null || libraryDragging || !deferredCheck) return;
        const {sequence, result} = deferredCheck;
        deferredCheck = null;
        applyCheck(sequence, result);
      }, 0);
    }
    document.addEventListener('pointerdown', event => {
      if (event.button === 0 && event.target.closest('#library-list, #flow-stage, .flow-parameters')) heldPointer = event.pointerId;
    }, true);
    ['pointerup', 'pointercancel'].forEach(name => document.addEventListener(name, event => {
      if (heldPointer !== event.pointerId) return;
      heldPointer = null;
      finishGesture();
    }));
    window.addEventListener('blur', () => {
      heldPointer = null;
      libraryDragging = false;
      finishGesture();
    });
    qs('#library-list').addEventListener('dragstart', () => { libraryDragging = true; });
    qs('#library-list').addEventListener('dragend', () => {
      libraryDragging = false;
      heldPointer = null;
      finishGesture();
    });

    // 每次修改後（稍等一下）請伺服器檢查，問題列在上方與節點上
    function scheduleCheck() {
      clearTimeout(checkTimer);
      checkSeq += 1;
      deferredCheck = null;
      checkTimer = setTimeout(async () => {
        const sequence = ++checkSeq;
        const result = await api('POST', '/api/workflows/check', {definition});
        applyCheck(sequence, result);
      }, 300);
    }

    function changed(options) {
      dirty = true;
      editVersion += 1;
      render(options);
      scheduleCheck();
    }

    async function save() {
      if (saving) return false;
      saving = true;
      const savedEdit = editVersion;
      clearTimeout(checkTimer); checkSeq += 1;
      busy(saveButton, true);
      qs('#workflow-save-state').textContent = text.saving;
      const result = await api('PUT', '/api/workflows/' + path(data.id), {baseVersion: version, definition});
      busy(saveButton, false);
      saving = false;
      if (!result.ok) {
        saveButton.disabled = false;
        qs('#workflow-save-state').textContent = text.unsaved;
        if (result.status === 409) toast(text.stale);
        else toast(errorMessage(result));
        return false;
      }
      const created = result.data.version !== version;
      version = result.data.version;
      dirty = savedEdit !== editVersion;
      if (!dirty) problems = result.data.problems;
      else scheduleCheck();
      render({settings: false});
      toast(text.saved);
      if (created) refreshCompositeSummary();
      return true;
    }

    function addNode(sceneId, position) {
      const scene = library.get(sceneId);
      if (!scene || scene.archived || !scene.revisions.length) return;
      const node = {id: newNodeId(), sceneId: scene.id, revision: scene.publishedRevision || scene.revisions[0].number, inputs: {}};
      resetInputs(node);
      node.position = position || {x: 40, y: Math.max(40, ...definition.nodes.map(item => item.position.y + nodeHeight + rowGap))};
      definition.nodes.push(node);
      selected = definition.nodes.length - 1;
      changed();
    }
    qs('#library-search').addEventListener('input', renderLibrary);
    qs('#library-list').addEventListener('click', event => {
      const button = event.target.closest('[data-add]');
      if (button) addNode(button.dataset.add);
    });
    qs('#library-list').addEventListener('dragstart', event => {
      const button = event.target.closest('[data-add]');
      if (!button) return;
      event.dataTransfer.setData('application/x-rpa-scene', button.dataset.add);
      event.dataTransfer.effectAllowed = 'copy';
    });
    const stage = qs('#flow-stage'), viewport = qs('#canvas-viewport');
    viewport.addEventListener('dragover', event => {
      if (!event.dataTransfer.types.includes('application/x-rpa-scene')) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      viewport.classList.add('is-drop-target');
    });
    viewport.addEventListener('dragleave', event => {
      if (!viewport.contains(event.relatedTarget)) viewport.classList.remove('is-drop-target');
    });
    viewport.addEventListener('drop', event => {
      const sceneId = event.dataTransfer.getData('application/x-rpa-scene');
      if (!sceneId) return;
      event.preventDefault();
      viewport.classList.remove('is-drop-target');
      const bounds = stage.getBoundingClientRect();
      addNode(sceneId, {x: Math.max(0, Math.min(100000, (event.clientX - bounds.left) / zoom - nodeWidth / 2)), y: Math.max(0, Math.min(100000, (event.clientY - bounds.top) / zoom - nodeHeight / 2))});
    });
    qs('#library-list').addEventListener('dragend', () => viewport.classList.remove('is-drop-target'));
    function pick(target) {
      const edge = target.closest('[data-edge]');
      const card = target.closest('[data-index]');
      if (edge) { selected = definition.nodes.findIndex(node => node.id === edge.dataset.target); selectedSource = edge.dataset.source; }
      else if (card) selected = Number(card.dataset.index);
      else return;
      render();
    }
    stage.addEventListener('click', event => {
      const out = event.target.closest('[data-out]'), input = event.target.closest('[data-in]');
      if (out) { picked = out.dataset.out; qs('#canvas-hint').textContent = fill(text.pick_target, {node: picked}); }
      else if (input && picked) connect(picked, input.dataset.in);
      else pick(event.target);
    });
    stage.addEventListener('keydown', event => {
      if (event.key === 'Escape') { picked = null; qs('#canvas-hint').textContent = text.canvas_hint; }
      const card = event.target.closest('[data-index]');
      const delta = {ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10]}[event.key];
      if (card && delta && event.target === card) {
        event.preventDefault(); const node = definition.nodes[Number(card.dataset.index)];
        node.position.x = Math.max(0, Math.min(100000, node.position.x + delta[0]));
        node.position.y = Math.max(0, Math.min(100000, node.position.y + delta[1]));
        changed(); qs('[data-node="' + node.id + '"]', stage).focus();
      } else if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('button')) {
        event.preventDefault(); pick(event.target);
      }
    });
    stage.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      const card = event.target.closest('[data-index]');
      if (!card || event.target.closest('button')) return;
      selected = Number(card.dataset.index); renderSettings();
      qsa('[data-index]', stage).forEach(el => { el.classList.toggle('selected', el === card); el.setAttribute('aria-pressed', String(el === card)); });
      const node = definition.nodes[selected], origin = {...node.position}, x = event.clientX, y = event.clientY;
      dragging = true; card.setPointerCapture(event.pointerId);
      let moved = false;
      card.onpointermove = ev => {
        if (Math.abs(ev.clientX - x) + Math.abs(ev.clientY - y) < 3 && !moved) return;
        moved = true;
        node.position.x = Math.max(0, Math.min(100000, origin.x + (ev.clientX - x) / zoom));
        node.position.y = Math.max(0, Math.min(100000, origin.y + (ev.clientY - y) / zoom));
        card.style.left = node.position.x + 'px'; card.style.top = node.position.y + 'px';
        drawEdges();
      };
      const end = () => { card.onpointermove = card.onpointerup = card.onpointercancel = null; dragging = false; if (moved) changed({settings: false}); };
      card.onpointerup = end; card.onpointercancel = end;
    });
    qsa('[data-zoom]').forEach(button => button.addEventListener('click', () => { zoom = Math.max(.2, Math.min(2, zoom + Number(button.dataset.zoom) * .1)); scale(); }));
    qs('[data-arrange]').addEventListener('click', () => {
      const positions = layoutPositions();
      if (!positions) { toast(text.cycle); return; }
      previousPositions = new Map(definition.nodes.map(node => [node.id, {...node.position}]));
      definition.nodes.forEach(node => { node.position = positions.get(node.id); });
      qs('[data-undo-arrange]').hidden = false;
      changed({settings: false});
      viewport.scrollTo(0, 0);
    });
    qs('[data-undo-arrange]').addEventListener('click', () => {
      definition.nodes.forEach(node => { if (previousPositions?.has(node.id)) node.position = previousPositions.get(node.id); });
      previousPositions = null;
      qs('[data-undo-arrange]').hidden = true;
      changed({settings: false});
    });
    qs('[data-fit]').addEventListener('click', () => {
      const viewport = qs('#canvas-viewport');
      zoom = Math.max(.001, Math.min(1, viewport.clientWidth / parseFloat(stage.style.width), viewport.clientHeight / parseFloat(stage.style.height)));
      viewport.scrollTo(0, 0); scale();
    });
    qs('[data-reset-inputs]').addEventListener('click', () => {
      const node = definition.nodes[selected];
      if (!node) return;
      [...referencePending].filter(key => key.startsWith(node.id + ':')).forEach(key => referencePending.delete(key));
      resetInputs(node);
      changed();
    });

    // 節點固定值的檔案：一個一個傳到伺服器，全部成功才寫進定義（組合場景存檔後，這些檔案不會被清掉）
    async function uploadNodeFiles(node, name, spec, files) {
      const added = [];
      toast(messages.working);
      for (const file of files) {
        const result = await uploadFile(file, () => {});
        if (!result.ok) return toast(fill(messages.file_upload_failed, {name: file.name, error: errorMessage(result)}));
        const {file: id, name: shown, size, sha256} = result.data;
        added.push({file: id, name: shown, size, sha256});
      }
      node.inputs[name] = {value: spec.multiple ? added : added[0]};
      toast(fill(text.file_uploaded, {count: added.length}));
      changed();
    }

    function setBinding(node, name, value) {
      const spec = new Map((revisionOf(node) || {inputs: []}).inputs).get(name) || {};
      wirePending.delete(node.id + ':' + name);
      referencePending.delete(node.id + ':' + name);
      if (value === 'reference') {
        // 原本接著上游的出參時，改寫成同一個引用；其他來源等輸入內容後才換掉
        const current = node.inputs[name];
        referencePending.add(node.id + ':' + name);
        if (current?.node && !current.path) node.inputs[name] = {template: referenceText(current)};
        changed();
        return;
      }
      if (value === 'auto') {
        node.inputs[name] = {auto: true};
      } else if (value === 'default' || value === '') {
        delete node.inputs[name];
      } else if (value === 'value') {
        const initial = hasDefault(spec) ? spec.default
          : spec.type === 'boolean' ? false
          : spec.type === 'array' ? []
          : spec.type === 'object' ? {}
          : Array.isArray(spec.enum) ? spec.enum[0]
          : spec.type === 'integer' || spec.type === 'number' ? 0 : '';
        node.inputs[name] = {value: initial};
      } else {
        const [, upstream, output] = value.split(':');
        selectedSource = upstream;
        if (!canConnect(upstream, node.id)) return toast(text.cycle);
        if (!definition.edges.some(edge => edge.source === upstream && edge.target === node.id)) definition.edges.push({source: upstream, target: node.id});
        node.inputs[name] = {node: upstream, output};
      }
      changed();
    }

    const settings = root;
    settings.addEventListener('change', event => {
      const node = definition.nodes[selected];
      if (!node) return;
      const target = event.target;
      if (target.dataset.nodeFile !== undefined) {
        const name = target.dataset.nodeFile;
        const spec = new Map((revisionOf(node) || {inputs: []}).inputs).get(name) || {};
        const files = [...target.files];
        target.value = '';
        if (files.length) uploadNodeFiles(node, name, spec, files);
        return;
      }
      if (target.hasAttribute('data-parameter-source')) { selectedSource = target.value; render(); }
      else if (target.dataset.referenceSample !== undefined) {
        sampleChoice.set(target.dataset.referenceSample, target.value);
        renderReferencePickers();
        schedulePreview();
      }
      else if (target.dataset.field === 'repeat') {
        const count = Math.max(1, Math.min(20, parseInt(target.value, 10) || 1));
        target.value = count;
        if (count === 1) delete node.repeat; else node.repeat = count;
        changed({settings: false});
      } else if (target.dataset.edgeKind !== undefined) {
        const edge = ensureEdge(target.dataset.edgeKind, node.id);
        delete edge.when; delete edge.otherwise;
        if (target.value === 'when') {
          const outputs = revisionOf(definition.nodes.find(item => item.id === edge.source))?.outputs || [];
          edge.when = {output: outputs[0]?.[0] || '', empty: false};
        } else if (target.value === 'otherwise') edge.otherwise = true;
        changed();
      } else if (target.dataset.edgeOutput !== undefined) {
        const edge = explicitEdge(target.dataset.edgeOutput, node.id);
        if (edge?.when) { edge.when = {...edge.when, output: target.value}; changed(); }
      } else if (target.dataset.edgeOperator !== undefined) {
        const edge = explicitEdge(target.dataset.edgeOperator, node.id);
        if (!edge?.when) return;
        const before = conditionOperator(edge.when);
        const values = before === 'in' ? edge.when.in : before === 'equals' || before === 'notEquals' ? [edge.when[before]] : [];
        setCondition(edge, target.value, target.value === 'in' ? values : values.slice(0, 1));
        changed();
      } else if (target.dataset.field === 'revision') {
        node.revision = Number(target.value);
        const revision = revisionOf(node);
        if (revision) {
          const names = new Set(revision.inputs.map(([name]) => name));
          Object.keys(node.inputs).forEach(name => { if (!names.has(name)) delete node.inputs[name]; });
        }
        changed();
      } else if (target.dataset.source !== undefined) {
        setBinding(node, target.dataset.source, target.value);
      } else if (target.dataset.value !== undefined && target.tagName === 'SELECT') {
        const name = target.dataset.value;
        const spec = new Map(revisionOf(node).inputs).get(name);
        const values = spec.type === 'boolean' ? [true, false] : spec.enum;
        node.inputs[name] = {value: values[Number(target.value)]};
        changed({settings: false});
      }
    });
    // 打字時只更新定義與檢查，不重畫設定（游標才不會跳走）
    settings.addEventListener('input', event => {
      const target = event.target;
      const node = definition.nodes[selected];
      if (node && target.dataset.edgeValue !== undefined) {
        const edge = explicitEdge(target.dataset.edgeValue, node.id);
        if (!edge?.when) return;
        const operator = conditionOperator(edge.when), type = outputType(edge.source, edge.when.output);
        const parts = operator === 'in' ? target.value.split(/[,，、]/).map(item => item.trim()).filter(Boolean) : [target.value];
        setCondition(edge, operator, parts.map(item => parseConditionValue(item, type)));
        changed({settings: false});
        return;
      }
      if (node && target.dataset.reference !== undefined) {
        updateReference(node, target.dataset.reference, target.value);
        return;
      }
      if (!node || target.dataset.value === undefined || target.tagName !== 'INPUT') return;
      const name = target.dataset.value;
      const spec = new Map(revisionOf(node).inputs).get(name);
      let value = target.value;
      if (spec.type === 'integer' && /^-?\d+$/.test(value.trim())) value = parseInt(value, 10);
      else if (spec.type === 'number' && value.trim() !== '' && !Number.isNaN(Number(value))) value = Number(value);
      else if (spec.type === 'array' || spec.type === 'object') {
        // array、object 入參（ADR 0020）的固定值寫 JSON；還沒寫完時保留文字，檢查會說明
        try { value = JSON.parse(value); } catch { /* 保留文字 */ }
      }
      node.inputs[name] = {value};
      changed({settings: false});
    });
    // 參數可拖曳，也可依次點選出參與入參；鍵盤 Enter／Space 使用相同按鈕。
    const parameters = qs('.flow-parameters');
    new ResizeObserver(() => requestAnimationFrame(drawParameterWires)).observe(qs('#parameter-grid'));
    parameters.addEventListener('click', event => {
      const mode = event.target.closest('[data-mode]');
      const output = event.target.closest('[data-output-port]');
      const input = event.target.closest('[data-input-port]');
      const node = definition.nodes[selected];
      const viewSource = event.target.closest('[data-view-source]');
      const insert = event.target.closest('[data-insert]');
      if (insert) insertReference(insert.dataset.insertFor, insert.dataset.insert);
      else if (viewSource) { selectedSource = viewSource.dataset.viewSource; render(); }
      else if (mode && node) {
        const name = mode.dataset.name, key = mode.dataset.mode;
        if (key === 'wire') { wirePending.add(node.id + ':' + name); referencePending.delete(node.id + ':' + name); renderSettings(); }
        else {
          setBinding(node, name, key);
        }
      } else if (output) {
        parameterPicked = output.dataset.outputPort;
        qsa('[data-output-port]').forEach(port => port.classList.toggle('is-picked', port === output));
        qs('#parameter-hint').textContent = fill(text.pick_input, {name: parameterPicked});
      } else if (input && parameterPicked) bindParameter(parameterPicked, input.dataset.inputPort);
    });
    parameters.addEventListener('keydown', event => {
      if (event.key === 'Escape') { parameterPicked = null; renderSettings(); }
    });
    parameters.addEventListener('pointerdown', event => {
      const output = event.target.closest('[data-output-port]');
      if (!output || event.button !== 0) return;
      parameterPicked = output.dataset.outputPort;
      const origin = {x: event.clientX, y: event.clientY};
      let moved = false;
      const move = ev => {
        moved ||= Math.abs(ev.clientX - origin.x) + Math.abs(ev.clientY - origin.y) > 4;
        if (moved) { ev.preventDefault(); drawParameterWires({x: ev.clientX, y: ev.clientY}); }
      };
      const end = ev => {
        document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', end); document.removeEventListener('pointercancel', cancel);
        if (moved) {
          const input = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('[data-input-port]');
          if (input && ev.type !== 'pointercancel') bindParameter(output.dataset.outputPort, input.dataset.inputPort);
          else { parameterPicked = null; drawParameterWires(); }
        }
      };
      const cancel = ev => { parameterPicked = null; end(ev); drawParameterWires(); };
      document.addEventListener('pointermove', move, {passive: false}); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', cancel);
    });
    parameters.addEventListener('click', async event => {
      const button = event.target.closest('[data-inspect-contract]');
      if (!button) return;
      const node = definition.nodes.find(item => item.id === button.dataset.inspectNode);
      const kind = button.dataset.inspectContract;
      const result = await api('GET', '/api/scenes/' + path(node.sceneId) + '/sections/' + kind + '?revision=' + node.revision);
      if (!result.ok) return toast(errorMessage(result));
      modal(node.id + ' · ' + node.sceneId + ' · v' + node.revision, '<p class="hint">' + esc(text.pinned_contract) + '</p><pre class="contract-preview-code">' + esc(result.data.text) + '</pre><a class="button" href="/scenes/' + path(node.sceneId) + '#contract-' + kind + '" target="_blank" rel="noopener">' + esc(text.edit_contract_tab) + '</a>', null);
    });

    settings.addEventListener('click', event => {
      const remove = event.target.closest('[data-remove]'), unlink = event.target.closest('[data-unlink]');
      const node = definition.nodes[selected];
      if (!node) return;
      if (event.target.closest('[data-connect]')) connect(qs('[data-connect-source]').value, node.id);
      else if (unlink) {
        const source = unlink.dataset.unlink;
        definition.edges = definition.edges.filter(edge => edge.source !== source || edge.target !== node.id);
        Object.entries(node.inputs).forEach(([name, binding]) => { if (bindingSources(binding).includes(source)) { node.inputs[name] = {auto: true}; referencePending.delete(node.id + ':' + name); } });
        changed();
      } else if (remove) {
        definition.edges = definition.edges.filter(edge => edge.source !== node.id && edge.target !== node.id);
        definition.nodes.forEach(other => Object.entries(other.inputs).forEach(([name, binding]) => { if (bindingSources(binding).includes(node.id)) { other.inputs[name] = {auto: true}; referencePending.delete(other.id + ':' + name); } }));
        definition.nodes.splice(selected, 1);
        selected = Math.min(selected, definition.nodes.length - 1);
        changed();
      }
    });

    saveButton.addEventListener('click', save);

    const concurrency = qs('[data-concurrency]');
    if (concurrency) {
      concurrency.value = definition.concurrency || 1;
      concurrency.addEventListener('change', () => {
        const count = Math.max(1, Math.min(10, parseInt(concurrency.value, 10) || 1));
        concurrency.value = count;
        if (count === 1) delete definition.concurrency; else definition.concurrency = count;
        changed({settings: false});
      });
    }

    qs('[data-action="workflow-rename"]').addEventListener('click', () => {
      const dialog = workflowDialog(text.rename_title, {name: data.name, description: data.description}, messages.save, async () => {
        const value = name => qs('[name="' + name + '"]', dialog).value.trim();
        const result = await api('PUT', '/api/workflows/' + path(data.id), {baseVersion: version, name: value('name'), description: value('description')});
        if (!result.ok) {
          qs('.form-error', dialog).textContent = result.status === 409 ? text.stale : errorMessage(result);
          return;
        }
        version = result.data.version;
        data.name = result.data.name;
        data.description = result.data.description || '';
        qs('#title').textContent = data.name;
        qs('#title').title = data.name;
        qs('#description').textContent = data.description || text.description;
        $('#dialog').close();
        toast(text.saved);
      });
    });

    qs('[data-action="workflow-export"]').addEventListener('click', () => {
      const exported = {name: data.name, description: data.description || undefined, ...definition};
      download('workflow-' + data.id + '.json', JSON.stringify(exported, null, 2) + '\n');
    });

    qs('[data-action="workflow-check"]').addEventListener('click', async event => {
      clearTimeout(checkTimer);
      const sequence = ++checkSeq, button = event.currentTarget;
      busy(button, true);
      const result = await api('POST', '/api/workflows/check', {definition});
      busy(button, false);
      if (sequence !== checkSeq) return;
      if (!result.ok) return toast(fill(text.check_failed, {reason: errorMessage(result)}));
      problems = result.data.problems;
      render({settings: false});
      if (problems.length) showWorkflowIssues({id: data.id, definition, problems}, focusProblem);
      else toast(text.check_passed);
    });

    qs('[data-action="workflow-run"]').addEventListener('click', async () => {
      if ((dirty || legacy) && !(await save())) return;
      if (dirty) return toast(text.unsaved);
      const workflow = {id: data.id, name: data.name, definition, problems, publishedRevision: data.publishedRevision};
      if (problems.length) return showWorkflowIssues(workflow, focusProblem);
      openWorkflowRun(workflow, focusProblem, items => { problems = items; render({settings: false}); }, showLiveRun);
    });

    window.addEventListener('beforeunload', event => {
      if (!dirty) return;
      event.preventDefault();
      event.returnValue = '';
    });

    let liveRun = null, liveTimer = null, liveGeneration = 0;
    const livePanel = qs('#workflow-live'), runButton = qs('[data-action="workflow-run"]');
    function liveDetails(id) {
      const node = liveRun?.nodes.find(item => item.id === id);
      if (!node) return;
      qs('#live-detail').hidden = false;
      qs('#live-detail-title').textContent = node.id + ' · ' + node.sceneId + ' · v' + node.revision;
      qs('#live-inputs').textContent = JSON.stringify(node.run?.input || node.sources, null, 2);
      qs('#live-outputs').textContent = node.run?.output ? JSON.stringify(node.run.output, null, 2) : node.error || node.run?.error || text.live_waiting;
      const link = qs('#live-node-report');
      link.hidden = !node.run;
      if (node.run) link.href = '/runs/' + path(node.run.id);
    }
    function showLiveRun(run) {
      clearTimeout(liveTimer);
      liveGeneration += 1;
      const generation = liveGeneration;
      liveRun = run;
      livePanel.hidden = false;
      livePanel.dataset.run = run.id;
      livePanel.dataset.status = run.status;
      qs('#live-status').textContent = fill(text.live_summary, {version: run.workflowVersion, passed: run.nodes.filter(node => ['passed', 'reused'].includes(node.status)).length, total: run.nodes.length, status: text['status_' + run.status] || run.status});
      qs('#live-status').className = 'badge ' + (run.status === 'passed' ? 'green' : run.finished ? 'amber' : 'blue');
      qs('#live-report').href = '/playground/runs/' + path(run.id);
      qs('#live-error').textContent = run.error || '';
      qs('#live-error').hidden = !run.error;
      qs('#live-cancel').hidden = run.finished;
      qs('#live-cancel').disabled = run.cancelRequested;
      runButton.disabled = !run.finished;
      qs('#live-nodes').innerHTML = run.nodes.map(node => '<button type="button" class="chip-btn" data-live-node="' + esc(node.id) + '" data-status="' + esc(node.status) + '">' + esc(node.id + ' · ' + (text['status_' + node.status] || node.status)) + '</button>').join('');
      qsa('[data-live-node]').forEach(button => button.addEventListener('click', () => {
        livePanel.dataset.selectedNode = button.dataset.liveNode;
        liveDetails(button.dataset.liveNode);
      }));
      if (livePanel.dataset.selectedNode) liveDetails(livePanel.dataset.selectedNode);
      try { sessionStorage.setItem('rpa-live-' + data.id, run.id); } catch { /* 不依賴瀏覽器儲存 */ }
      if (!run.finished) liveTimer = setTimeout(() => pollLive(run.id, generation), 1000);
    }
    async function pollLive(id, generation) {
      const result = await api('GET', '/api/workflow-runs/' + path(id));
      if (generation !== liveGeneration) return;
      if (result.ok) showLiveRun(result.data);
      else {
        qs('#live-error').hidden = false;
        qs('#live-error').textContent = fill(text.live_poll_error, {reason: errorMessage(result)});
        liveTimer = setTimeout(() => pollLive(id, generation), 3000);
      }
    }
    qs('#live-cancel').addEventListener('click', () => {
      if (!liveRun || liveRun.finished) return;
      confirmDialog(text.cancel_title, text.cancel_body, text.cancel_action, async () => {
        const result = await api('POST', '/api/workflow-runs/' + path(liveRun.id) + '/cancel');
        $('#dialog').close();
        if (!result.ok) return toast(errorMessage(result));
        pollLive(liveRun.id, liveGeneration);
      });
    });
    qs('#live-collapse').addEventListener('click', () => { qs('#live-detail').hidden = true; delete livePanel.dataset.selectedNode; });
    try {
      const previous = sessionStorage.getItem('rpa-live-' + data.id);
      if (previous) api('GET', '/api/workflow-runs/' + path(previous)).then(result => { if (result.ok && !liveRun && result.data.workflowId === data.id) showLiveRun(result.data); });
    } catch { /* 沒有檢視歷史時照常編輯 */ }
    window.addEventListener('pagehide', () => { clearTimeout(liveTimer); liveGeneration += 1; });

    function rememberCanvas() {
      try { sessionStorage.setItem('rpa-canvas-' + data.id, JSON.stringify({node: definition.nodes[selected]?.id, source: selectedSource, zoom, left: viewport.scrollLeft, top: viewport.scrollTop})); } catch { /* 私密模式無儲存空間時仍可操作 */ }
    }
    try {
      const saved = JSON.parse(sessionStorage.getItem('rpa-canvas-' + data.id) || 'null');
      if (saved) {
        const index = definition.nodes.findIndex(node => node.id === saved.node);
        if (index >= 0) selected = index;
        selectedSource = saved.source;
        if (Number.isFinite(saved.zoom)) zoom = Math.max(.001, Math.min(2, saved.zoom));
        requestAnimationFrame(() => viewport.scrollTo(saved.left || 0, saved.top || 0));
      }
    } catch { /* 舊版或無效檢視狀態不影響定義 */ }
    viewport.addEventListener('scroll', rememberCanvas, {passive: true});
    window.addEventListener('pagehide', rememberCanvas);
    renderLibrary();
    render();
    const query = new URLSearchParams(location.search);
    if (query.has('node')) focusProblem({node: query.get('node'), input: query.get('input')});
  }

  function bindWorkflowRun() {
    const root = qs('#workflow-run');
    if (!root) return;
    const text = pageText();
    const run = root.dataset.run;
    const cancel = qs('[data-action="cancel-workflow-run"]');
    if (cancel) {
      cancel.addEventListener('click', () => {
        confirmDialog(text.cancel_title, text.cancel_body, text.cancel_action, async () => {
          const result = await api('POST', '/api/workflow-runs/' + path(run) + '/cancel');
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          flash(messages.cancel_requested);
          location.reload();
        });
      });
    }
    qsa('[data-action="rerun-workflow"]').forEach(button => {
      button.addEventListener('click', async () => {
        const resume = button.dataset.resume === '1';
        busy(button, true);
        const result = await api('POST', '/api/workflow-runs/' + path(run) + '/rerun', {resume, idempotencyKey: newKey()});
        if (!result.ok) {
          busy(button, false);
          return toast([errorMessage(result), ...problemLines(result)].join(messages.list_separator));
        }
        flash(resume ? text.resumed : messages.rerun_started);
        location.href = '/playground/runs/' + path(result.data.id);
      });
    });
    bindCompositeReport(root, run);
    if (root.hasAttribute('data-poll')) {
      pollUntilChanged('/api/workflow-runs/' + path(run), root.dataset.signature,
        data => data.status + '|' + data.nodes.map(node => node.status + ':' + node.iterations).join(','));
    }
  }

  // 組合運行的匯總報告（2026-10-27）：節點明細的展開與收起、從結論或時間軸跳到節點。
  // 執行中每次狀態改變會重新載入頁面：展開了哪些節點記在 sessionStorage，載入後照樣展開。
  function bindCompositeReport(root, run) {
    const nodes = qsa('details.creport-node', root);
    if (!nodes.length) return;
    const key = 'creport-open:' + run;
    const remember = () => {
      try { sessionStorage.setItem(key, JSON.stringify(nodes.filter(node => node.open).map(node => node.dataset.node))); } catch (error) { /* 瀏覽器不給存就算了 */ }
    };
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch (error) { saved = null; }
    if (Array.isArray(saved)) nodes.forEach(node => { node.open = saved.includes(node.dataset.node); });
    const reveal = id => {
      const node = qs('#node-' + CSS.escape(id));
      if (!node) return;
      node.open = true;
      node.scrollIntoView({block: 'start', behavior: 'smooth'});
      node.classList.remove('anchor-hit');
      void node.offsetWidth;
      node.classList.add('anchor-hit');
      remember();
    };
    nodes.forEach(node => node.addEventListener('toggle', remember));
    qsa('[data-open-node]', root).forEach(link => link.addEventListener('click', event => {
      event.preventDefault();
      history.replaceState(null, '', '#node-' + link.dataset.openNode);
      reveal(link.dataset.openNode);
    }));
    qsa('[data-action="toggle-nodes"]', root).forEach(button => button.addEventListener('click', () => {
      nodes.forEach(node => { node.open = button.dataset.open === '1'; });
      remember();
    }));
    if (location.hash.startsWith('#node-')) reveal(decodeURIComponent(location.hash.slice(6)));
  }

  localizeTimes();
  // ---------------------------------------------------------------- 裝置（M9a 遠端 worker；M10.1 邀請）

  // 裝置的種類：worker 或錄製端（M10.2），各自一組 API
  const deviceApi = kind => kind === 'recorder' ? '/api/recorders' : '/api/workers';

  // 邀請只在這時候拿得到：一行邀請、分開的伺服器與代碼、命令列的用法
  function showInvite(worker, invite, kind) {
    modal(fill(messages.worker_invite_title, {name: worker.name}), qs('#worker-invite').innerHTML, null);
    const dialog = qs('#dialog-content');
    qsa('[data-app]', dialog).forEach(item => { item.hidden = item.dataset.app !== (kind || 'worker'); });
    qs('[name="invite"]', dialog).value = invite.line;
    qs('[name="server"]', dialog).value = invite.server;
    qs('[name="code"]', dialog).value = invite.code;
    const expires = qs('time[data-expires]', dialog);
    expires.setAttribute('datetime', invite.expiresAt);
    expires.textContent = invite.expiresAt;
    localizeTimes();
    const command = kind === 'recorder' ? 'uv run rpa recorder --invite "' : 'uv run rpa worker --invite "';
    qs('[data-command="cli"]', dialog).textContent = command + invite.line + '"';
    const field = qs('[name="invite"]', dialog);
    field.focus();
    field.select();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(invite.line).then(() => toast(messages.worker_copied), () => {});
    }
    $('#dialog').addEventListener('close', () => location.reload(), {once: true});
  }

  async function inviteWorker(workerId, kind) {
    return api('POST', deviceApi(kind) + '/' + path(workerId) + '/invite');
  }

  // ---------------------------------------------------------------- 運行回看的錄影設定（M12）

  function bindVideoSettings() {
    const form = qs('[data-video-settings]');
    if (!form) return;
    const toggle = qs('[data-action="toggle-video-settings"]');
    const panel = qs('#video-settings');
    if (toggle && panel) {
      toggle.addEventListener('click', () => {
        panel.hidden = !panel.hidden;
        toggle.setAttribute('aria-expanded', String(!panel.hidden));
        if (!panel.hidden) panel.scrollIntoView({block: 'nearest'});
      });
    }
    form.addEventListener('submit', async event => {
      event.preventDefault();
      const error = qs('.form-error', form);
      error.textContent = '';
      const body = {
        enabled: form.elements.enabled.checked,
        keepPassedDays: Number(form.elements.keepPassedDays.value),
        keepOtherDays: Number(form.elements.keepOtherDays.value),
        maxTotalGb: Number(form.elements.maxTotalGb.value),
      };
      const result = await api('PUT', '/api/settings/video', body);
      if (!result.ok) {
        error.textContent = errorMessage(result);
        return;
      }
      flash(messages.saved);
      location.reload();
    });
  }

  function bindWorkers() {
    const root = qs('#workers');
    if (!root) return;
    qs('[data-action="new-worker"]').addEventListener('click', () => {
      modal(messages.worker_create_title, qs('#worker-form').innerHTML, {label: messages.worker_create_action, run: async () => {
        const dialog = qs('#dialog-content');
        const value = name => qs('[name="' + name + '"]', dialog).value.trim();
        const kind = value('kind') || 'worker';
        const result = await api('POST', deviceApi(kind), {id: value('id'), name: value('name') || null});
        if (!result.ok) return dialogError(dialog, result);
        const invited = await inviteWorker((result.data.worker || result.data.recorder).id, kind);
        if (!invited.ok) {
          $('#dialog').close();
          toast(errorMessage(invited));
          return location.reload();
        }
        showInvite(invited.data.worker || invited.data.recorder, invited.data.invite, kind);
      }});
      qs('[name="id"]', qs('#dialog-content')).focus();
    });
    const patch = async (button, disabled) => {
      busy(button, true);
      const result = await api('PATCH', deviceApi(button.dataset.kind) + '/' + path(button.dataset.worker), {disabled});
      if (!result.ok) {
        busy(button, false);
        return toast(errorMessage(result));
      }
      flash(disabled ? messages.worker_disabled : messages.worker_enabled);
      location.reload();
    };
    qsa('[data-action="disable-worker"]').forEach(button => button.addEventListener('click', () => patch(button, true)));
    qsa('[data-action="enable-worker"]').forEach(button => button.addEventListener('click', () => patch(button, false)));
    qsa('[data-action="invite-worker"]').forEach(button => {
      button.addEventListener('click', () => {
        confirmDialog(fill(messages.worker_invite_again_title, {name: button.dataset.name}), messages.worker_invite_again_body, messages.worker_invite_again_action, async () => {
          const result = await inviteWorker(button.dataset.worker, button.dataset.kind);
          if (!result.ok) {
            $('#dialog').close();
            return toast(errorMessage(result));
          }
          showInvite(result.data.worker || result.data.recorder, result.data.invite, button.dataset.kind);
        });
      });
    });
    qsa('[data-action="delete-worker"]').forEach(button => {
      button.addEventListener('click', () => {
        confirmDialog(fill(messages.worker_delete_title, {name: button.dataset.name}), messages.worker_delete_body, messages.worker_delete_action, async () => {
          const result = await api('DELETE', deviceApi(button.dataset.kind) + '/' + path(button.dataset.worker));
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    });
    qsa('[name="default-target"]').forEach(input => {
      input.addEventListener('change', async () => {
        const result = await api('PUT', '/api/settings/default-target', {target: input.value});
        toast(result.ok ? messages.saved : errorMessage(result));
      });
    });
    // 自動更新裝置（ADR 0018）：勾選立刻儲存
    qsa('[name="device-updates-auto"]').forEach(input => {
      input.addEventListener('change', async () => {
        const result = await api('PUT', '/api/settings/device-updates', {auto: input.checked});
        toast(result.ok ? messages.saved : errorMessage(result));
      });
    });
    // 透過錄製端時另外顯示的選單（三段分工；預設不顯示叢集管理與管理後台）：勾選立刻儲存
    qsa('[data-recorder-menus]').forEach(group => {
      group.addEventListener('change', async () => {
        const menus = qsa('input[name="recorder-menu"]:checked', group).map(input => input.value);
        const result = await api('PATCH', '/api/recorders/' + path(group.dataset.recorderMenus), {menus});
        toast(result.ok ? messages.saved : errorMessage(result));
      });
    });
    // 允不允許 Agent 在這台調試、是否只允許無頭（M14）：勾選立刻儲存
    qsa('[data-recorder-agent]').forEach(group => {
      group.addEventListener('change', async event => {
        const input = event.target;
        const result = await api('PATCH', '/api/recorders/' + path(group.dataset.recorderAgent), {[input.name]: input.checked});
        if (!result.ok) input.checked = !input.checked;
        toast(result.ok ? messages.saved : errorMessage(result));
      });
    });
    // 狀態（上線、忙碌、離線）改變時重新載入；對話框開著時不打擾
    if (root.hasAttribute('data-poll')) {
      const states = () => qsa('tr[data-state]').map(row => row.dataset.state).join('|');
      const current = states();
      const timer = setInterval(async () => {
        if ($('#dialog').open) return;
        const [workers, recorders] = await Promise.all([api('GET', '/api/workers'), api('GET', '/api/recorders')]);
        if (!workers.ok || !recorders.ok) return;
        const next = workers.data.workers.map(worker => 'worker:' + worker.id + ':' + worker.status + ':' + (worker.currentRun || ''))
          .concat(recorders.data.recorders.map(item => 'recorder:' + item.id + ':' + item.status + ':' + item.active)).join('|');
        if (next !== current) {
          clearInterval(timer);
          location.reload();
        }
      }, 5000);
    }
  }

  // ---------------------------------------------------------------- API 用戶端（M14）

  function bindAgents() {
    const root = qs('#agents');
    if (!root) return;
    const base = (root.dataset.apiUrl || location.origin) + '/agent-api/v1';
    const checked = (dialog, name) => qsa('[name="' + name + '"]:checked', dialog).map(input => input.value);
    const lines = text => text.split(/[\s,，]+/).map(item => item.trim()).filter(Boolean);

    function showKey(agent, key) {
      modal(fill(messages.agent_key_title, {name: agent.name}), qs('#agent-key').innerHTML, null);
      const dialog = qs('#dialog-content');
      qs('[name="key"]', dialog).value = key;
      qs('[name="base"]', dialog).value = base;
      qs('[data-command="curl"]', dialog).textContent = 'curl -H "Authorization: Bearer ' + key + '" ' + base + '/meta';
      const field = qs('[name="key"]', dialog);
      field.focus();
      field.select();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(key).then(() => toast(messages.agent_copied), () => {});
      }
      $('#dialog').addEventListener('close', () => location.reload(), {once: true});
    }

    function fillForm(dialog, agent) {
      const set = (name, value) => { qs('[name="' + name + '"]', dialog).value = value; };
      const tick = (name, values) => qsa('[name="' + name + '"]', dialog).forEach(input => { input.checked = values.includes(input.value); });
      set('id', agent ? agent.id : '');
      set('name', agent ? agent.name : '');
      set('description', agent ? agent.description || '' : '');
      tick('scope', agent ? agent.scopes : ['scenes:read', 'runs:read', 'projects:read']);
      qs('[name="all-domains"]', dialog).checked = !agent || agent.domains === null;
      tick('domain', agent && agent.domains ? agent.domains : []);
      qs('[name="all-projects"]', dialog).checked = !agent || agent.projects === null;
      tick('project', agent && agent.projects ? agent.projects : []);
      tick('recorder', agent ? agent.recorders : []);
      set('target', agent && agent.target ? agent.target : '');
      qs('[name="all-workers"]', dialog).checked = !agent || agent.workers === null;
      tick('worker', agent && agent.workers ? agent.workers : []);
      set('max-debug', agent ? agent.limits.debugSessions : 2);
      set('max-queued', agent ? agent.limits.queuedRuns : 20);
      qs('[name="page-content"]', dialog).checked = Boolean(agent && agent.pageContent);
      set('allowed-ips', agent && agent.allowedIps ? agent.allowedIps.join(', ') : '');
      set('expires', agent && agent.expiresAt ? agent.expiresAt.slice(0, 10) : '');
      if (agent) qs('[name="id"]', dialog).readOnly = true;
      // 「不限」和個別勾選互斥
      [['all-domains', 'domain'], ['all-projects', 'project'], ['all-workers', 'worker']].forEach(([all, item]) => {
        const everything = qs('[name="' + all + '"]', dialog);
        const sync = () => qsa('[name="' + item + '"]', dialog).forEach(input => { input.disabled = everything.checked; });
        everything.addEventListener('change', sync);
        sync();
      });
    }

    function readPolicy(dialog) {
      const value = name => qs('[name="' + name + '"]', dialog).value.trim();
      const expires = value('expires');
      const ips = lines(value('allowed-ips'));
      return {
        scopes: checked(dialog, 'scope'),
        domains: qs('[name="all-domains"]', dialog).checked ? null : checked(dialog, 'domain'),
        projects: qs('[name="all-projects"]', dialog).checked ? null : checked(dialog, 'project'),
        recorders: checked(dialog, 'recorder'),
        target: value('target') || null,
        workers: qs('[name="all-workers"]', dialog).checked ? null : checked(dialog, 'worker'),
        maxDebugSessions: Number(value('max-debug') || 0),
        maxQueuedRuns: Number(value('max-queued') || 0),
        pageContent: qs('[name="page-content"]', dialog).checked,
        allowedIps: ips.length ? ips : null,
        expiresAt: expires ? new Date(expires + 'T23:59:59').toISOString() : null,
      };
    }

    function agentDialog(agent) {
      const title = agent ? fill(messages.agent_edit_title, {name: agent.name}) : messages.agent_create_title;
      modal(title, qs('#agent-form').innerHTML, {label: agent ? messages.save : messages.agent_create_action, run: async () => {
        const dialog = qs('#dialog-content');
        const value = name => qs('[name="' + name + '"]', dialog).value.trim();
        const fields = {name: value('name') || null, description: value('description'), policy: readPolicy(dialog)};
        if (agent) {
          const result = await api('PATCH', '/api/agents/' + path(agent.id), fields);
          if (!result.ok) return dialogError(dialog, result);
          flash(messages.saved);
          return location.reload();
        }
        const result = await api('POST', '/api/agents', {id: value('id'), ...fields});
        if (!result.ok) return dialogError(dialog, result);
        showKey(result.data.agent, result.data.key);
      }});
      const dialog = qs('#dialog-content');
      fillForm(dialog, agent);
      qs(agent ? '[name="name"]' : '[name="id"]', dialog).focus();
    }

    const agentOf = button => JSON.parse(button.closest('tr[data-agent]').dataset.agent);
    qs('[data-action="new-agent"]').addEventListener('click', () => agentDialog(null));
    qsa('[data-action="edit-agent"]').forEach(button => button.addEventListener('click', () => agentDialog(agentOf(button))));
    const toggle = async (button, disabled) => {
      busy(button, true);
      const result = await api('PATCH', '/api/agents/' + path(agentOf(button).id), {disabled});
      if (!result.ok) {
        busy(button, false);
        return toast(errorMessage(result));
      }
      flash(disabled ? messages.agent_disabled : messages.agent_enabled);
      location.reload();
    };
    qsa('[data-action="disable-agent"]').forEach(button => button.addEventListener('click', () => toggle(button, true)));
    qsa('[data-action="enable-agent"]').forEach(button => button.addEventListener('click', () => toggle(button, false)));
    qsa('[data-action="rotate-agent"]').forEach(button => {
      button.addEventListener('click', () => {
        const agent = agentOf(button);
        confirmDialog(fill(messages.agent_rotate_title, {name: agent.name}), messages.agent_rotate_body, messages.agent_rotate_action, async () => {
          const result = await api('POST', '/api/agents/' + path(agent.id) + '/key');
          if (!result.ok) {
            $('#dialog').close();
            return toast(errorMessage(result));
          }
          showKey(result.data.agent, result.data.key);
        });
      });
    });
    qsa('[data-action="delete-agent"]').forEach(button => {
      button.addEventListener('click', () => {
        const agent = agentOf(button);
        confirmDialog(fill(messages.agent_delete_title, {name: agent.name}), messages.agent_delete_body, messages.agent_delete_action, async () => {
          const result = await api('DELETE', '/api/agents/' + path(agent.id));
          $('#dialog').close();
          if (!result.ok) return toast(errorMessage(result));
          location.reload();
        });
      });
    });
  }

  // ---------------------------------------------------------------- RPA Python 套件（ADR 0027）

  // 改的都是草稿：加入、修改、移除之後按「檢查」，檢查在伺服器背景執行（輪詢進度，做完重新載入），
  // 通過才能發布。找套件：名稱或 import 名稱查詢版本、上架時間、每個平台有沒有 wheel。
  function bindPythonPackages() {
    const root = qs('#python-packages');
    if (!root) return;
    const base = '/api/python-packages';
    const families = ['windows', 'macos', 'linux'];
    const sizeText = bytes => {
      if (bytes === null || bytes === undefined) return '—';
      const units = ['B', 'KB', 'MB', 'GB'];
      let value = bytes;
      let unit = 0;
      while (value >= 1024 && unit < units.length - 1) {
        value /= 1024;
        unit += 1;
      }
      return (unit === 0 ? String(value) : value.toFixed(1)) + ' ' + units[unit];
    };
    const dateText = stamp => (stamp ? new Date(stamp).toLocaleDateString(document.documentElement.lang) : '—');
    const reload = text => {
      if (text) flash(text);
      location.reload();
    };

    // 加入或修改：found 是查詢的結果（加入時），item 是清單裡的一項（修改時）
    function packageDialog(item, found) {
      const name = item ? item.name : found.name;
      const title = fill(item ? messages.pkg_edit_title : messages.pkg_add_title, {name});
      modal(title, qs('#pkg-form').innerHTML, {label: item ? messages.save : messages.pkg_add_action, run: async () => {
        const dialog = qs('#dialog-content');
        const value = key => qs('[name="' + key + '"]', dialog).value.trim();
        const platforms = qsa('[name="platform"]:checked', dialog).map(input => input.value);
        const body = {
          name: value('name'),
          spec: value('spec'),
          platforms: platforms.length === families.length ? [] : platforms,
          note: value('note'),
          allowNew: qs('[name="allow-new"]', dialog).checked,
        };
        if (!platforms.length) return void (qs('.form-error', dialog).textContent = messages.pkg_platforms_required);
        const result = await api('POST', base + '/draft/packages', body);
        if (!result.ok) return dialogError(dialog, result);
        reload(item ? messages.pkg_saved : fill(messages.pkg_added, {name: body.name}));
      }});
      const dialog = qs('#dialog-content');
      const field = key => qs('[name="' + key + '"]', dialog);
      field('name').value = name;
      field('name').readOnly = true;
      field('spec').value = item ? item.spec : '';
      field('note').value = item ? item.note || '' : '';
      field('allow-new').checked = Boolean(item ? item.allowNew : found && found.cooldown && !found.allowed);
      let allowed = item && item.platforms.length ? item.platforms : families;
      if (found) {
        // 沒有 wheel 的系統預設不勾（那個系統的裝置沒有這個套件）
        const missing = families.filter(family => Object.entries(found.platforms).some(([tag, wheel]) => tag.startsWith(family + '-') && !wheel));
        allowed = families.filter(family => !missing.includes(family));
        if (missing.length) qs('[data-platform-hint]', dialog).textContent = fill(messages.pkg_platforms_missing, {platforms: missing.map(family => messages['pkg_family_' + family]).join(messages.list_separator)});
        if (found.cooldown) field('spec').placeholder = found.allowed ? '==' + found.allowed : '';
      }
      qsa('[name="platform"]', dialog).forEach(input => { input.checked = allowed.includes(input.value); });
      field('spec').focus();
    }

    const rowItem = button => JSON.parse(button.closest('tr[data-package]').dataset.package);
    qsa('[data-action="pkg-edit"]').forEach(button => button.addEventListener('click', () => packageDialog(rowItem(button), null)));

    qsa('[data-action="pkg-remove"]').forEach(button => {
      button.addEventListener('click', async () => {
        const item = rowItem(button);
        busy(button, true);
        const impact = await api('GET', base + '/impact?name=' + path(item.name));
        busy(button, false);
        if (!impact.ok) return toast(errorMessage(impact));
        const used = impact.data.scenes.filter(scene => scene.published);
        modal(fill(messages.pkg_remove_title, {name: item.name}), qs('#pkg-remove-form').innerHTML, {label: messages.pkg_remove_action, run: async () => {
          const dialog = qs('#dialog-content');
          const reason = used.length ? qs('[name="reason"]', dialog).value.trim() : '';
          if (used.length && !reason) return void (qs('.form-error', dialog).textContent = messages.pkg_reason_required);
          const result = await api('POST', base + '/draft/remove', {name: item.name, reason});
          if (!result.ok) return dialogError(dialog, result);
          reload(fill(messages.pkg_removed, {name: item.name}));
        }});
        const dialog = qs('#dialog-content');
        qs('[data-remove-body]', dialog).textContent = fill(messages.pkg_remove_body, {name: item.name});
        if (impact.data.scenes.length) {
          qs('[data-remove-used]', dialog).hidden = false;
          qs('[data-remove-warning]', dialog).textContent = fill(used.length ? messages.pkg_remove_used : messages.pkg_remove_drafts, {name: item.name, count: used.length});
          qs('[data-remove-scenes]', dialog).innerHTML = impact.data.scenes.map(scene =>
            '<li><a href="/scenes/' + path(scene.sceneId) + '">' + esc(scene.name) + '</a> v' + esc(scene.number) +
            (scene.published ? '' : ' <span class="tag">' + esc(messages.pkg_unpublished) + '</span>') +
            ' <span class="muted mono">import ' + esc(scene.modules.join(', ')) + '</span></li>').join('');
          qs('[name="reason"]', dialog).closest('label').hidden = !used.length;
        }
      });
    });

    // ---- 找套件
    const form = qs('[data-pkg-lookup]');
    const output = qs('#pkg-lookup-result');
    const lookupError = qs('[data-pkg-lookup-error]');
    const pypi = qs('[data-pypi-search]');
    const query = form.elements.q;
    query.addEventListener('input', () => {
      const words = query.value.trim();
      pypi.href = 'https://pypi.org/search/' + (words ? '?q=' + encodeURIComponent(words) : '');
    });

    function showFound(found) {
      const lines = [];
      const title = '<h3>' + esc(found.name) + ' <span class="mono">' + esc(found.latest) + '</span>' +
        (found.inList ? ' <span class="badge green">' + esc(messages.pkg_in_list) + '</span>' : '') + '</h3>';
      if (found.import) lines.push(fill(messages.pkg_import_name, {module: found.import, name: found.name}));
      const meta = found.metadata || {};
      if (meta.summary) lines.push(meta.summary);
      lines.push(fill(messages.pkg_latest, {version: found.latest, date: dateText(found.uploaded)}));
      if (found.cooldown) {
        lines.push(found.allowed ? fill(messages.pkg_cooldown, {version: found.latest, allowed: found.allowed}) : messages.pkg_cooldown_none);
      }
      if (found.installed) lines.push(fill(messages.pkg_installed, {version: found.installed}));
      if (!found.uploadTimes) lines.push(messages.pkg_no_upload_times);
      if (meta.license) lines.push(fill(messages.pkg_license, {license: meta.license}));
      if (meta.requires && meta.requires.length) lines.push(fill(messages.pkg_requires, {names: meta.requires.join(', ')}));
      const wheels = Object.entries(found.platforms).map(([tag, wheel]) =>
        '<div><dt>' + esc(tag) + '</dt><dd>' + (wheel ? esc(sizeText(wheel.size)) : '<span class="badge red">' + esc(messages.pkg_no_wheel) + '</span>') + '</dd></div>').join('');
      const links = '<a class="external-link" href="https://pypi.org/project/' + path(found.name) + '/" target="_blank" rel="noopener noreferrer">PyPI</a>' +
        (meta.homepage ? ' · <a class="external-link" href="' + esc(meta.homepage) + '" target="_blank" rel="noopener noreferrer">' + esc(messages.pkg_homepage) + '</a>' : '');
      const blocked = found.blocked ? '<div class="notice warn">' + esc(messages['pkg_' + found.blocked] || found.blocked) + '</div>' : '';
      const action = found.blocked ? '' : '<div class="actions"><button class="button primary" type="button" data-action="pkg-add">' +
        esc(found.inList ? messages.pkg_edit_action : messages.pkg_add_button) + '</button></div>';
      // 查到的套件：名稱與版本、說明、每個平台的 wheel 成格排列、連結與加入（2026-12-02 整理）
      output.innerHTML = '<div class="pkg-found">' + title + '<div class="pkg-found-lines">' +
        lines.map(line => '<p>' + esc(line) + '</p>').join('') + '<p>' + links + '</p></div>' +
        '<p class="cell-sub">' + esc(messages.pkg_wheels) + '</p><dl class="kv-grid pkg-wheels">' + wheels + '</dl>' +
        blocked + action + '</div>';
      output.hidden = false;
      const add = qs('[data-action="pkg-add"]', output);
      if (add) {
        add.addEventListener('click', () => {
          const row = qsa('tr[data-package]').map(tr => JSON.parse(tr.dataset.package)).find(item => item.name.toLowerCase().replace(/[-_.]+/g, '-') === found.key);
          packageDialog(row || null, row ? null : found);
        });
      }
    }

    async function lookup(text) {
      query.value = text;
      query.dispatchEvent(new Event('input'));
      lookupError.textContent = '';
      output.hidden = true;
      const button = qs('button[type="submit"]', form);
      busy(button, true);
      const result = await api('GET', base + '/lookup?q=' + encodeURIComponent(text.trim()));
      busy(button, false);
      if (!result.ok) return void (lookupError.textContent = errorMessage(result));
      showFound(result.data);
      output.scrollIntoView({block: 'nearest'});
    }
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (query.value.trim()) lookup(query.value);
    });
    qsa('[data-lookup]').forEach(button => button.addEventListener('click', () => lookup(button.dataset.lookup)));
    // 運行報告「缺模組」的連結帶著 ?q=模組：打開就查詢
    const initial = new URLSearchParams(location.search).get('q');
    if (initial && initial.trim()) {
      form.scrollIntoView({block: 'start'});
      lookup(initial.trim().slice(0, 100));
    }

    // ---- 檢查、發布、放棄、回到某一版、檢查更新
    const post = async (button, url, body, text) => {
      busy(button, true);
      const result = await api('POST', url, body);
      if (!result.ok) {
        busy(button, false);
        return toast(errorMessage(result));
      }
      reload(text);
    };
    const check = qs('[data-action="pkg-check"]');
    if (check) check.addEventListener('click', () => post(check, base + '/draft/check', {upgrade: false}, messages.pkg_check_started));
    const upgrade = qs('[data-action="pkg-upgrade"]');
    if (upgrade) {
      upgrade.addEventListener('click', () => confirmDialog(messages.pkg_upgrade_title, messages.pkg_upgrade_body, messages.pkg_upgrade_action, () => {
        $('#dialog').close();
        post(upgrade, base + '/draft/check', {upgrade: true}, messages.pkg_check_started);
      }));
    }
    const discard = qs('[data-action="pkg-discard"]');
    if (discard) {
      discard.addEventListener('click', () => confirmDialog(messages.pkg_discard_title, messages.pkg_discard_body, messages.pkg_discard_action, async () => {
        const result = await api('DELETE', base + '/draft');
        $('#dialog').close();
        if (!result.ok) return toast(errorMessage(result));
        reload(messages.pkg_discarded);
      }));
    }
    const publish = qs('[data-action="pkg-publish"]');
    if (publish) {
      publish.addEventListener('click', () => {
        const number = publish.dataset.number;
        modal(fill(messages.pkg_publish_title, {number}), qs('#pkg-publish-form').innerHTML, {label: messages.pkg_publish_action, run: async () => {
          const dialog = qs('#dialog-content');
          const result = await api('POST', base + '/draft/publish', {note: qs('[name="note"]', dialog).value.trim()});
          if (!result.ok) return dialogError(dialog, result);
          reload(fill(messages.pkg_published, {number: result.data.number}));
        }});
      });
    }
    qsa('[data-action="pkg-restore"]').forEach(button => {
      const number = button.dataset.number;
      button.addEventListener('click', () => confirmDialog(fill(messages.pkg_restore_title, {number}), fill(messages.pkg_restore_body, {number}), messages.pkg_restore_action, () => {
        $('#dialog').close();
        post(button, base + '/revisions/' + path(number) + '/restore', undefined, messages.pkg_check_started);
      }));
    });

    // 檢查中：輪詢進度，做完重新載入
    if (root.dataset.state === 'checking') {
      const line = qs('[data-pkg-progress]');
      const poll = async () => {
        const result = await api('GET', base);
        if (result.ok) {
          const draft = result.data.draft;
          if (!draft || draft.status !== 'checking') return reload();
          const progress = result.data.progress;
          if (progress && line) {
            line.textContent = progress.step === 'download'
              ? fill(messages.pkg_progress_download, {done: progress.doneFiles, files: progress.files, size: sizeText(progress.doneBytes), total: sizeText(progress.bytes), speed: sizeText(progress.speed)})
              : messages['pkg_progress_' + progress.step] || messages.pkg_progress_resolve;
          }
        }
        setTimeout(poll, 2000);
      };
      setTimeout(poll, 1000);
    }

    // ---- 設定與測速
    const settings = qs('[data-pkg-settings]');
    settings.addEventListener('submit', async event => {
      event.preventDefault();
      const error = qs('.form-error', settings);
      error.textContent = '';
      const field = key => settings.elements[key];
      const body = {
        source: field('source').value,
        customUrl: field('customUrl').value.trim(),
        proxy: field('proxy').value.trim(),
        caFile: field('caFile').value.trim(),
        cooldownDays: Number(field('cooldownDays').value),
        parallel: Number(field('parallel').value),
        workerDownloads: Number(field('workerDownloads').value),
        keepVersions: Number(field('keepVersions').value),
      };
      const result = await api('PUT', base + '/settings', body);
      if (!result.ok) return void (error.textContent = errorMessage(result));
      reload(messages.saved);
    });
    const speed = qs('[data-action="pkg-speed-test"]');
    speed.addEventListener('click', async () => {
      busy(speed, true);
      const result = await api('POST', base + '/speed-test');
      busy(speed, false);
      if (!result.ok) return toast(errorMessage(result));
      reload(messages.pkg_speed_done);
    });
  }

  // 錄製端（macOS 的 WKWebView）會依系統的「自動將字首大寫」把輸入框的第一個字母改成大寫
  // （demo-001 變成 Demo-001）。代號、網址、定位器、入參都不該被改：所有文字輸入框關掉自動大寫、
  // 自動校正與拼字檢查；對話框之類之後才加進來的輸入框也一樣。
  const TEXT_FIELDS = 'input:not([type]), input[type="text"], input[type="url"], input[type="search"], input[type="email"], input[type="tel"], textarea';
  function plainTyping(field) {
    if (!field.matches || !field.matches(TEXT_FIELDS)) return;
    if (!field.hasAttribute('autocapitalize')) field.setAttribute('autocapitalize', 'off');
    if (!field.hasAttribute('autocorrect')) field.setAttribute('autocorrect', 'off');
    if (!field.hasAttribute('spellcheck')) field.spellcheck = false;
  }
  function bindPlainTyping() {
    qsa(TEXT_FIELDS).forEach(plainTyping);
    new MutationObserver(records => records.forEach(record => record.addedNodes.forEach(node => {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      plainTyping(node);
      qsa(TEXT_FIELDS, node).forEach(plainTyping);
    }))).observe(document.body, {childList: true, subtree: true});
    document.addEventListener('focusin', event => plainTyping(event.target));
  }

  bindPlainTyping();
  bindLanguage();
  bindFilters();
  bindPublish();
  bindScenes();
  bindFolders();
  bindCompositePublish();
  bindCompositeSettings();
  bindDomains();
  bindProjects();
  bindSync();
  bindSceneSettings();
  bindEditor();
  bindSceneAnchors(bindScripts());
  bindRunForm();
  bindBatchForm();
  bindBatchShared();
  bindMembers();
  bindPasswordForm();
  bindUsers();
  bindBatch();
  bindAttachments();
  bindRun();
  bindRoles();
  bindRecording();
  bindRecordingDetail();
  bindDebug();
  bindContract();
  bindRerun();
  bindPlayground();
  bindWorkflowEditor();
  bindWorkflowRun();
  bindWorkers();
  bindAgents();
  bindPythonPackages();
  bindVideoSettings();
  showFlash();
})();
