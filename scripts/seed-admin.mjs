import bcrypt from "bcryptjs";
import mysql from "mysql2/promise";

async function main() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);
  
  // Set password for existing user id=1
  const hash = await bcrypt.hash("admin123", 10);
  await conn.query("UPDATE users SET passwordHash = ? WHERE id = 1", [hash]);
  console.log("Password set for user id=1 (admin123)");
  
  // Also create the default admin if not exists
  const [existing] = await conn.query("SELECT id FROM users WHERE email = ?", ["admin@institut-taxi.fr"]);
  if (existing.length === 0) {
    const adminHash = await bcrypt.hash("admin123", 10);
    await conn.query(
      "INSERT INTO users (openId, name, email, role, passwordHash, createdAt, updatedAt, lastSignedIn) VALUES (?, ?, ?, ?, ?, NOW(), NOW(), NOW())",
      ["local-admin-" + Date.now(), "Administrateur", "admin@institut-taxi.fr", "admin", adminHash]
    );
    console.log("Default admin created: admin@institut-taxi.fr / admin123");
  } else {
    console.log("Default admin already exists");
  }
  
  await conn.end();
}

main().catch(console.error);
