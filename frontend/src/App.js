// frontend/js/app.js
const GRAPHQL_API = 'http://localhost:5000/graphql';
const results = document.getElementById('results');
const spinner = document.getElementById('spinner');
const form = document.getElementById('itemForm');

function showSpinner(show = true) {
    spinner.classList.toggle('hidden', !show);
    spinner.setAttribute('aria-hidden', !show);
}

async function graphqlRequest(query, variables = {}) {
    const res = await fetch(GRAPHQL_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, variables }),
    });
    if (!res.ok) throw new Error('Network error ' + res.status);
    const body = await res.json();
    if (body.errors) throw new Error(body.errors.map(e => e.message).join(', '));
    return body.data;
}

// Fetch items
async function fetchItems() {
    showSpinner(true);
    try {
        const data = await graphqlRequest(`
            query {
                items {
                    id
                    title
                    description
                }
            }
        `);
        renderItems(data.items);
    } catch (err) {
        results.innerHTML = `<div class="item"><div class="meta"><div class="title">Error</div><div class="desc">${err.message}</div></div></div>`;
    } finally {
        showSpinner(false);
    }
}

function renderItems(items) {
    if (!items.length) {
        results.innerHTML = '<div class="item"><div class="meta"><div class="title">No items</div></div></div>';
        return;
    }
    results.innerHTML = items.map(i => `
    <div class="item" data-id="${i.id}">
      <div class="meta">
        <div class="title">${escapeHtml(i.title)}</div>
        <div class="desc">${escapeHtml(i.description || '')}</div>
      </div>
      <div>
        <button data-action="delete">Delete</button>
      </div>
    </div>
  `).join('');
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// form submit -> create item
form.addEventListener('submit', async(e) => {
    e.preventDefault();
    const title = document.getElementById('title').value.trim();
    const description = document.getElementById('desc').value.trim();
    if (!title) return alert('Title required');

    showSpinner(true);
    try {
        await graphqlRequest(`
            mutation($title: String!, $description: String) {
                addItem(title: $title, description: $description) {
                    id
                }
            }
        `, { title, description });

        document.getElementById('title').value = '';
        document.getElementById('desc').value = '';
        await fetchItems();
    } catch (err) {
        alert(err.message);
    } finally {
        showSpinner(false);
    }
});

// delegate delete button -> delete item
results.addEventListener('click', async(e) => {
    const btn = e.target.closest('button[data-action="delete"]');
    if (!btn) return;
    const itemEl = btn.closest('.item');
    const id = itemEl.dataset.id;
    if (!confirm('Delete item?')) return;

    showSpinner(true);
    try {
        await graphqlRequest(`
            mutation($id: ID!) {
                deleteItem(id: $id)
            }
        `, { id });
        await fetchItems();
    } catch (err) {
        alert(err.message);
    } finally {
        showSpinner(false);
    }
});

// initial load
fetchItems();