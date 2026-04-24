const API = '/api/persons';

// ─── PAGE ENCODER ────────────────────────────────────────────────────────────
const form = document.getElementById('person-form');
if (form) {
  const nomInput    = document.getElementById('nom');
  const prenomInput = document.getElementById('prenom');
  const emailInput  = document.getElementById('email');
  const submitBtn   = document.getElementById('submit-btn');
  const cancelBtn   = document.getElementById('cancel-btn');
  const formTitle   = document.getElementById('form-title');
  const errorMsg    = document.getElementById('form-error');
  const successMsg  = document.getElementById('success-msg');

  const editId = new URLSearchParams(location.search).get('id');

  if (editId) {
    formTitle.textContent = 'Modifier la personne';
    submitBtn.textContent = 'Enregistrer';
    cancelBtn.classList.remove('hidden');

    fetch(`${API}/${editId}`)
      .then(r => r.json())
      .then(p => {
        nomInput.value    = p.nom;
        prenomInput.value = p.prenom;
        emailInput.value  = p.email || '';
      })
      .catch(() => showError('Impossible de charger la personne.'));
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    hideMessages();

    const body = { nom: nomInput.value.trim(), prenom: prenomInput.value.trim(), email: emailInput.value.trim() };
    const url    = editId ? `${API}/${editId}` : API;
    const method = editId ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) return showError(data.error || 'Erreur serveur');

      if (editId) {
        window.location.href = '/list.html';
      } else {
        form.reset();
        successMsg.textContent = `${data.prenom} ${data.nom} ajouté(e) avec succès.`;
        successMsg.classList.remove('hidden');
      }
    } catch {
      showError('Impossible de contacter le serveur.');
    }
  });

  function showError(msg) {
    errorMsg.textContent = msg;
    errorMsg.classList.remove('hidden');
  }

  function hideMessages() {
    errorMsg.classList.add('hidden');
    successMsg.classList.add('hidden');
  }
}

// ─── PAGE LISTE ───────────────────────────────────────────────────────────────
const tbody = document.getElementById('persons-body');
if (tbody) {
  loadPersons();

  async function loadPersons() {
    try {
      const res     = await fetch(API);
      const persons = await res.json();
      renderList(persons);
    } catch {
      document.getElementById('empty-msg').textContent = 'Erreur lors du chargement.';
      document.getElementById('empty-msg').classList.remove('hidden');
    }
  }

  function renderList(persons) {
    const countBadge = document.getElementById('count-badge');
    const emptyMsg   = document.getElementById('empty-msg');
    const table      = document.getElementById('persons-table');

    countBadge.textContent = persons.length;

    if (persons.length === 0) {
      table.classList.add('hidden');
      emptyMsg.classList.remove('hidden');
      return;
    }

    table.classList.remove('hidden');
    emptyMsg.classList.add('hidden');

    tbody.innerHTML = persons.map((p, i) => `
      <tr>
        <td>${i + 1}</td>
        <td>${escape(p.nom)}</td>
        <td>${escape(p.prenom)}</td>
        <td>${p.email ? `<a href="mailto:${escape(p.email)}">${escape(p.email)}</a>` : '—'}</td>
        <td>
          <a href="/?id=${p.id}" class="btn-edit">Modifier</a>
          <button class="btn-delete" onclick="deletePerson(${p.id}, '${escape(p.prenom)} ${escape(p.nom)}')">Supprimer</button>
        </td>
      </tr>
    `).join('');
  }

  window.deletePerson = async (id, label) => {
    if (!confirm(`Supprimer ${label} ?`)) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
      if (res.ok) loadPersons();
    } catch {
      alert('Erreur lors de la suppression.');
    }
  };

  function escape(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
}
