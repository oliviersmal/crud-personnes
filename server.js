const express = require('express');
const path    = require('path');
const db      = require('./database');

const app  = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/persons', (req, res) => {
  res.json(db.all().sort((a, b) => a.nom.localeCompare(b.nom) || a.prenom.localeCompare(b.prenom)));
});

app.get('/api/persons/:id', (req, res) => {
  const person = db.findById(Number(req.params.id));
  if (!person) return res.status(404).json({ error: 'Personne introuvable' });
  res.json(person);
});

app.post('/api/persons', (req, res) => {
  const { nom, prenom, email } = req.body;
  if (!nom?.trim() || !prenom?.trim())
    return res.status(400).json({ error: 'Nom et prénom requis' });
  res.status(201).json(db.create(nom.trim(), prenom.trim(), email?.trim() || ''));
});

app.put('/api/persons/:id', (req, res) => {
  const { nom, prenom, email } = req.body;
  if (!nom?.trim() || !prenom?.trim())
    return res.status(400).json({ error: 'Nom et prénom requis' });
  const person = db.update(Number(req.params.id), nom.trim(), prenom.trim(), email?.trim() || '');
  if (!person) return res.status(404).json({ error: 'Personne introuvable' });
  res.json(person);
});

app.delete('/api/persons/:id', (req, res) => {
  if (!db.remove(Number(req.params.id)))
    return res.status(404).json({ error: 'Personne introuvable' });
  res.status(204).send();
});

app.listen(PORT, () => console.log(`Serveur démarré → http://localhost:${PORT}`));
