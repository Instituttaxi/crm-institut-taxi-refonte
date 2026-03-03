import mysql from "mysql2/promise";

const url = process.env.DATABASE_URL;
const conn = await mysql.createConnection(url);

// 1. creneau sur inscriptions_sessions
try {
  await conn.execute(
    `ALTER TABLE inscriptions_sessions ADD COLUMN creneau ENUM('jour','soir','weekend','repassage') NOT NULL DEFAULT 'jour'`
  );
  console.log("OK: creneau ajouté sur inscriptions_sessions");
} catch (e) {
  if (e.code === "ER_DUP_FIELDNAME") console.log("SKIP: creneau existe déjà");
  else throw e;
}

// 2. statutExamenTheorique sur stagiaires
try {
  await conn.execute(
    `ALTER TABLE stagiaires ADD COLUMN statutExamenTheorique ENUM('en_attente','reussi','echoue') NOT NULL DEFAULT 'en_attente'`
  );
  console.log("OK: statutExamenTheorique ajouté sur stagiaires");
} catch (e) {
  if (e.code === "ER_DUP_FIELDNAME") console.log("SKIP: statutExamenTheorique existe déjà");
  else throw e;
}

// Vérification
const [rows1] = await conn.execute("SHOW COLUMNS FROM inscriptions_sessions LIKE 'creneau'");
const [rows2] = await conn.execute("SHOW COLUMNS FROM stagiaires LIKE 'statutExamenTheorique'");
console.log("VERIFY inscriptions_sessions.creneau:", JSON.stringify(rows1[0]));
console.log("VERIFY stagiaires.statutExamenTheorique:", JSON.stringify(rows2[0]));

await conn.end();
