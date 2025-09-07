const sqlite3 = require('sqlite3').verbose();

// Attempt to create a new database file
const db = new sqlite3.Database('./test.db', (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the database.');
    db.run('CREATE TABLE IF NOT EXISTS test (id INTEGER PRIMARY KEY, name TEXT)', (err) => {
      if (err) {
        console.error('Error creating table:', err.message);
      } else {
        console.log('Table created (or already exists).');
      }
      db.close();
    });
  }
});
