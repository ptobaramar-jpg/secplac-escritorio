const express = require('express');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', 'db', 'secplac.db');
const dbDir = path.dirname(DB_PATH);
if(!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

const exists = fs.existsSync(DB_PATH);
const db = new sqlite3.Database(DB_PATH);

db.serialize(() => {
  if(!exists){
    db.run(`CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, name TEXT, password TEXT)`);
    db.run(`INSERT INTO users (email, name, password) VALUES ('admin@secplac.local','Admin Secplac','password123')`);
    db.run(`CREATE TABLE projects (id INTEGER PRIMARY KEY, name TEXT, locality TEXT, type TEXT, status TEXT, budget INTEGER, lat REAL, lng REAL)`);
    db.run(`INSERT INTO projects (name, locality, type, status, budget, lat, lng) VALUES ('Plaza La Esperanza','Villa Centro','Áreas Verdes','execution',120000000,-33.574,-71.683)`);
  }
});

const app = express();
app.use(express.json());

app.get('/api/projects', (req,res)=>{
  db.all("SELECT * FROM projects", [], (err, rows) => {
    if(err) return res.status(500).json({error: err.message});
    res.json(rows);
  });
});

app.get('/api/users', (req,res)=>{
  db.all("SELECT id,email,name FROM users", [], (err, rows) => {
    if(err) return res.status(500).json({error: err.message});
    res.json(rows);
  });
});

app.post('/api/projects', (req,res)=>{
  const { name, locality, type, status, budget, lat, lng } = req.body;
  db.run("INSERT INTO projects (name,locality,type,status,budget,lat,lng) VALUES (?,?,?,?,?,?,?)",
    [name, locality, type, status, budget || 0, lat || 0, lng || 0],
    function(err){
      if(err) return res.status(500).json({error: err.message});
      db.get("SELECT * FROM projects WHERE id = ?", [this.lastID], (err,row)=>{
        res.status(201).json(row);
      });
    });
});

const PORT = 4000;
app.listen(PORT, ()=> console.log('Backend listening on', PORT));
