// backend/src/db/database.js
const path    = require('path');
const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
require('dotenv').config();

const DB_PATH = path.join(__dirname, '../../', process.env.DB_FILE || 'solaire.db');

let db;

async function connecterDB() {
  db = await open({
    filename: DB_PATH,
    driver: sqlite3.Database,
  });

  await db.exec(`PRAGMA journal_mode = WAL;`);
  await db.exec(`PRAGMA foreign_keys = ON;`);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS mesures (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      temperature REAL    NOT NULL,
      courant     REAL    NOT NULL,
      tension     REAL    NOT NULL,
      puissance   REAL    NOT NULL,
      humidite    REAL    NOT NULL,
      ldr1        REAL    NOT NULL,
      ldr2        REAL    NOT NULL,
      poussiere   REAL    NOT NULL,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS alertes (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      niveau     TEXT NOT NULL,
      capteur    TEXT NOT NULL,
      message    TEXT NOT NULL,
      valeur     REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS nettoyages (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
    );
  `);

  console.log('✅ Base de données prête :', DB_PATH);
  return db;
}

function getDB() {
  return db;
}

module.exports = { connecterDB, getDB };