import mysql from "promise-mysql";


import config from "./../config";

// Pool: si la base en la nube corta una conexion inactiva, el pool abre otra sola
const connection = mysql.createPool({
    connectionLimit: 5,
    host: config.host,
    port: config.port,
    database: config.database,
    user: config.user,
    password: config.password,
    ssl: config.ssl
        ? (config.sslCa ? { ca: config.sslCa } : { rejectUnauthorized: true })
        : undefined
});


const getConnection = () => {
    return connection;
}

module.exports = {
    getConnection
}
