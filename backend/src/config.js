import { config } from "dotenv";


config();


export  default{
    host: process.env.HOST,
    port: process.env.DB_PORT || 3306,
    database: process.env.DATABASE,
    // DB_USER / DB_PASSWORD: "USER" choca con la variable del sistema en Linux (Render)
    user: process.env.DB_USER || "",
    password: process.env.DB_PASSWORD || process.env.PASSWORD || "",
    // Bases en la nube (Aiven, TiDB) exigen SSL: poner DB_SSL=true
    ssl: process.env.DB_SSL === "true",
    // Certificado CA (Aiven): pegar el contenido de ca.pem en la variable DB_CA_CERT
    sslCa: (process.env.DB_CA_CERT || "").replace(/\\n/g, "\n")
}
