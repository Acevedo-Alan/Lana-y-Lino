import mysql from "promise-mysql";


import config from "./../config";

const connection = mysql.createConnection({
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
