const mysql2 = require('mysql2');

const connection = mysql2.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'CurriculosLink'
});

connection.connect((err) => {
  if (err) {
    throw err;
  } else {
    console.log("MySql Conectado");
  }
});

module.exports = connection;
