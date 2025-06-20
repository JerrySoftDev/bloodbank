// const fs = require("fs");
// const path = require("path");
// const sql = require("mssql");

// // Load .env values
// // require("dotenv").config();
// require("dotenv").config({ path: path.resolve(__dirname, "../.env.local") });


// const sqlDir = path.join(__dirname, "./sp");

// const config = {
//     user: process.env.DB_USER,
//     password: process.env.DB_PASSWORD,
//     server: process.env.DB_HOST, // e.g. "localhost"
//     database: process.env.DB_NAME,
//     options: {
//         encrypt: false, // set true for Azure
//         trustServerCertificate: true,
//     },
// };

// async function runScripts() {
//     try {
//         const pool = await sql.connect(config);
//         const files = fs.readdirSync(sqlDir).filter(file => file.endsWith(".sql"));

//         for (const file of files) {
//             const script = fs.readFileSync(path.join(sqlDir, file), "utf8");
//             console.log(`\n🔄 Running: ${file}`);
//             const queries = script.split("GO"); // Split on GO
//             for (const query of queries) {
//                 const trimmed = query.trim();
//                 if (trimmed) {
//                     await pool.request().query(trimmed);
//                 }
//             }
//             console.log(`✅ Executed: ${file}`);
//         }

//         await pool.close();
//         console.log("\n✅ All scripts executed successfully!");
//     } catch (err) {
//         console.error("❌ Error executing scripts:", err);
//     }
// }

// runScripts();
