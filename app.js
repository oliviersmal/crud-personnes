const STORAGE_KEY = 'crud_persons';

function getPersons() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
}

function savePersons(persons) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(persons));
}

function nextId(persons) {
  return persons.length === 0 ? 1 : Math.max(...persons.map(p => p.id)) + 1;
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── PAGE ENCODER ─────────────────────────────────────────────────────────────
const form = document.getElementById('person-form');
if (form) {
  const nomInput   = document.getElementById('nom');
  const prenomInput= document.getElementById('prenom');
  const emailInput = document.getElementById('email');
  const submitBtn  = document.getElementById('submit-btn');
  const cancelBtn  = document.getElementById('cancel-btn');
  const formTitle  = document.getElementById('form-title');
  const errorMsg   = document.getElementById('form-error');
  const successMsg = document.getElementById('success-msg');

  const editId = Number(new URLSearchParams(location.search).get('id'));

  if (editId) {
    const person = getPersons().find(p => p.id === editId);
    if (person) {
      formTitle.textContent  = 'Modifier la personne';
      submitBtn.textContent  = 'Enregistrer';
      cancelBtn.classList.remove('hidden');
      nomInput.value    = person.nom;
      prenomInput.value = person.prenom;
      emailInput.value  = person.email || '';
    } else {
      errorMsg.textContent = 'Personne introuvable.';
      errorMsg.classList.remove('hidden');
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorMsg.classList.add('hidden');
    successMsg.classList.add('hidden');

    const nom    = nomInput.value.trim();
    const prenom = prenomInput.value.trim();
    const email  = emailInput.value.trim();

    if (!nom || !prenom) {
      errorMsg.textContent = 'Nom et prénom requis.';
      errorMsg.classList.remove('hidden');
      return;
    }

    const persons = getPersons();

    if (editId) {
      const idx = persons.findIndex(p => p.id === editId);
      if (idx !== -1) {
        persons[idx].nom    = nom;
        persons[idx].prenom = prenom;
        persons[idx].email  = email;
        savePersons(persons);
      }
      window.location.href = 'list.html';
    } else {
      persons.push({ id: nextId(persons), nom, prenom, email });
      savePersons(persons);
      form.reset();
      successMsg.textContent = `${prenom} ${nom} ajouté(e) avec succès.`;
      successMsg.classList.remove('hidden');
    }
  });
}

// ─── PAGE LISTE ───────────────────────────────────────────────────────────────
const tbody = document.getElementById('persons-body');
if (tbody) {
  renderList();

  function renderList() {
    const persons    = getPersons();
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
        <td>${esc(p.nom)}</td>
        <td>${esc(p.prenom)}</td>
        <td>${p.email ? `<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : '—'}</td>
        <td>
          <a href="index.html?id=${p.id}" class="btn-edit">Modifier</a>
          <button class="btn-delete" onclick="deletePerson(${p.id})">Supprimer</button>
        </td>
      </tr>
    `).join('');
  }

  window.deletePerson = (id) => {
    const persons = getPersons();
    const person  = persons.find(p => p.id === id);
    if (!person) return;
    if (!confirm(`Supprimer ${person.prenom} ${person.nom} ?`)) return;
    savePersons(persons.filter(p => p.id !== id));
    renderList();
  };
}
