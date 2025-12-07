(() => {
  const STORAGE_KEY = 'shopping-list-state';
  const form = document.getElementById('item-form');
  const nameInput = document.getElementById('name');
  const amountInput = document.getElementById('amount');
  const shopInput = document.getElementById('shop');
  const listEl = document.getElementById('list');
  const openCountEl = document.getElementById('open-count');
  const doneCountEl = document.getElementById('done-count');
  const submitBtn = document.getElementById('submit-btn');
  const formTitle = document.getElementById('form-title');
  const cancelBtn = document.getElementById('cancel-btn');
  const closeFormBtn = document.getElementById('close-form-btn');
  const openFormBtn = document.getElementById('open-form-btn');
  const sortButtons = Array.from(document.querySelectorAll('.pill'));

  let state = loadState();
  let editingId = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const items = (parsed.items || []).map(item => ({
          ...item,
          // Backward compatibility: migrate old "category" field to "shop".
          shop: item.shop != null ? item.shop : (item.category || ''),
        }));
        const sortBy = parsed.sortBy === 'category' ? 'shop' : (parsed.sortBy || 'newest');
        return { items, sortBy };
      }
    } catch (err) {
      console.error('Failed to read saved state', err);
    }
    return { items: [], sortBy: 'newest' };
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function resetForm() {
    form.reset();
    editingId = null;
    submitBtn.textContent = '+ Add Item';
    formTitle.textContent = 'Add New Item';
  }

  function sortItems(items) {
    const copy = [...items];
    if (state.sortBy === 'newest') {
      copy.sort((a, b) => b.createdAt - a.createdAt);
    } else if (state.sortBy === 'oldest') {
      copy.sort((a, b) => a.createdAt - b.createdAt);
    } else if (state.sortBy === 'shop') {
      copy.sort((a, b) => {
        const shopA = (a.shop || '').toLowerCase();
        const shopB = (b.shop || '').toLowerCase();
        if (shopA === shopB) {
          return a.name.localeCompare(b.name);
        }
        return shopA.localeCompare(shopB);
      });
    }
    return copy;
  }

  function render() {
    openCountEl.textContent = state.items.filter(i => !i.completed).length;
    doneCountEl.textContent = state.items.filter(i => i.completed).length;

    sortButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.sort === state.sortBy);
    });

    const openItems = sortItems(state.items.filter(i => !i.completed));
    const completedItems = state.items.filter(i => i.completed).sort((a, b) => a.completedAt - b.completedAt);

    listEl.innerHTML = '';

    const combined = [...openItems, ...completedItems];

    if (!combined.length) {
      listEl.innerHTML = '<div class="empty">Your list is empty. Start by adding an item.</div>';
      return;
    }

    combined.forEach(item => {
      const row = document.createElement('div');
      row.className = 'item' + (item.completed ? ' completed' : '');
      row.dataset.id = item.id;

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = item.completed;
      checkbox.setAttribute('aria-label', 'Mark item complete');
      checkbox.dataset.action = 'toggle';
      checkbox.dataset.id = item.id;

      const content = document.createElement('div');

      const title = document.createElement('div');
      title.className = 'title';
      title.textContent = item.name;

      const meta = document.createElement('div');
      meta.className = 'meta';
      if (item.shop) {
        const shop = document.createElement('span');
        shop.className = 'tag';
        shop.textContent = item.shop;
        meta.appendChild(shop);
      }
      if (item.amount) {
        const qty = document.createElement('span');
        qty.className = 'qty';
        qty.textContent = item.amount;
        meta.appendChild(qty);
      }
      if (!meta.children.length) {
        const emptyMeta = document.createElement('span');
        emptyMeta.className = 'tag';
        emptyMeta.style.background = '#f5f7fb';
        emptyMeta.textContent = 'Uncategorized';
        meta.appendChild(emptyMeta);
      }

      content.appendChild(title);
      content.appendChild(meta);

      const iconWrap = document.createElement('div');
      iconWrap.className = 'icons';

      const editBtn = document.createElement('button');
      editBtn.className = 'icon-btn';
      editBtn.dataset.action = 'edit';
      editBtn.dataset.id = item.id;
      editBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M12 20h9"></path>
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"></path>
        </svg>`;

      const delBtn = document.createElement('button');
      delBtn.className = 'icon-btn';
      delBtn.dataset.action = 'delete';
      delBtn.dataset.id = item.id;
      delBtn.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6b7280" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          <line x1="10" y1="11" x2="10" y2="17"></line>
          <line x1="14" y1="11" x2="14" y2="17"></line>
        </svg>`;

      iconWrap.appendChild(editBtn);
      iconWrap.appendChild(delBtn);

      row.appendChild(checkbox);
      row.appendChild(content);
      row.appendChild(iconWrap);

      listEl.appendChild(row);
    });
  }

  function upsertItem(event) {
    event.preventDefault();
    const name = nameInput.value.trim();
    const amount = amountInput.value.trim();
    const shop = shopInput.value.trim();
    if (!name) return;

    if (editingId) {
      state.items = state.items.map(item =>
        item.id === editingId
          ? { ...item, name, amount, shop }
          : item
      );
    } else {
      const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
      state.items.unshift({
        id,
        name,
        amount,
        shop,
        completed: false,
        createdAt: Date.now(),
        completedAt: null,
      });
    }

    persist();
    resetForm();
    render();
    nameInput.focus();
  }

  function startEdit(id) {
    const item = state.items.find(i => i.id === id);
    if (!item) return;
    editingId = id;
    nameInput.value = item.name;
    amountInput.value = item.amount || '';
    shopInput.value = item.shop || '';
    submitBtn.textContent = 'Update Item';
    formTitle.textContent = 'Edit Item';
    nameInput.focus();
  }

  function removeItem(id) {
    state.items = state.items.filter(i => i.id !== id);
    persist();
    render();
  }

  function toggleCompleted(id) {
    state.items = state.items.map(item => {
      if (item.id === id) {
        const completed = !item.completed;
        return {
          ...item,
          completed,
          completedAt: completed ? Date.now() : null,
        };
      }
      return item;
    });
    persist();
    render();
  }

  form.addEventListener('submit', upsertItem);
  cancelBtn.addEventListener('click', () => {
    resetForm();
  });

  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === 'edit') {
      startEdit(id);
    } else if (action === 'delete') {
      removeItem(id);
    }
  });

  listEl.addEventListener('change', (e) => {
    const checkbox = e.target;
    if (checkbox.dataset.action === 'toggle') {
      toggleCompleted(checkbox.dataset.id);
    }
  });

  sortButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      state.sortBy = btn.dataset.sort;
      persist();
      render();
    });
  });

  closeFormBtn.addEventListener('click', () => {
    resetForm();
    document.getElementById('form-card').style.display = 'none';
  });

  openFormBtn.addEventListener('click', () => {
    document.getElementById('form-card').style.display = 'block';
    nameInput.focus();
  });

  // Initialize
  render();
})();
