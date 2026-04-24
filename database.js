const fs   = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'data.json');

function read() {
  if (!fs.existsSync(FILE)) return { nextId: 1, persons: [] };
  return JSON.parse(fs.readFileSync(FILE, 'utf8'));
}

function write(data) {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = {
  all()          { return read().persons; },
  findById(id)   { return read().persons.find(p => p.id === id) || null; },
  create(nom, prenom, email = '') {
    const data = read();
    const person = { id: data.nextId++, nom, prenom, email };
    data.persons.push(person);
    write(data);
    return person;
  },
  update(id, nom, prenom, email = '') {
    const data = read();
    const idx  = data.persons.findIndex(p => p.id === id);
    if (idx === -1) return null;
    data.persons[idx] = { id, nom, prenom, email };
    write(data);
    return data.persons[idx];
  },
  remove(id) {
    const data = read();
    const idx  = data.persons.findIndex(p => p.id === id);
    if (idx === -1) return false;
    data.persons.splice(idx, 1);
    write(data);
    return true;
  },
};
