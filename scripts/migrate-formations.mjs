import mysql from 'mysql2/promise';

async function main() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);

  // 1. Ajouter formationSuivie dans inscriptions_sessions
  try {
    await conn.execute('ALTER TABLE inscriptions_sessions ADD COLUMN formationSuivie varchar(128) NULL AFTER financement');
    console.log('✅ formationSuivie ajouté dans inscriptions_sessions');
  } catch(e) { console.log('⚠️ formationSuivie déjà existant:', e.message); }

  // 2. Ajouter departement dans stagiaires
  try {
    await conn.execute('ALTER TABLE stagiaires ADD COLUMN departement varchar(10) NULL AFTER formation');
    console.log('✅ departement ajouté dans stagiaires');
  } catch(e) { console.log('⚠️ departement stagiaires déjà existant:', e.message); }

  // 3. Table de normalisation des formations
  const normalizeMap = [
    ['Initial Taxi',   'Taxi initial'],
    ['Initiale Taxi',  'Taxi initial'],
    ['Taxi Initial',   'Taxi initial'],
    ['Initial VTC',    'VTC initial'],
    ['Initiale VTC',   'VTC initial'],
    ['VTC Initial',    'VTC initial'],
    ['Passerelle',     'Passerelle Taxi'],
    ['Mobilité Taxi',  'Mobilité Taxi 75'],
    ['Mobilité 75',    'Mobilité Taxi 75'],
    ['Mobilité 92',    'Mobilité Taxi 92'],
    ['FCO',            'FCO Taxi'],
    ['FCO TAXI',       'FCO Taxi'],
  ];

  // 4. Normaliser formations dans prospects
  for (const [old, newVal] of normalizeMap) {
    const [r] = await conn.execute('UPDATE prospects SET formation = ? WHERE formation = ?', [newVal, old]);
    if (r.affectedRows > 0) console.log(`✅ prospects: "${old}" → "${newVal}" (${r.affectedRows} lignes)`);
  }

  // 5. Normaliser formations dans stagiaires
  for (const [old, newVal] of normalizeMap) {
    const [r] = await conn.execute('UPDATE stagiaires SET formation = ? WHERE formation = ?', [newVal, old]);
    if (r.affectedRows > 0) console.log(`✅ stagiaires: "${old}" → "${newVal}" (${r.affectedRows} lignes)`);
  }

  // 6. Alimenter formationSuivie depuis stagiaire.formation pour les inscriptions existantes
  const [r6] = await conn.execute(`
    UPDATE inscriptions_sessions i
    JOIN stagiaires s ON i.stagiaireId = s.id
    SET i.formationSuivie = s.formation
    WHERE i.formationSuivie IS NULL AND s.formation IS NOT NULL
  `);
  console.log(`✅ formationSuivie alimenté depuis stagiaire.formation: ${r6.affectedRows} lignes`);

  // 7. Pour les sessions FCO/Mobilité, forcer formationSuivie = typeFormation de la session
  const [r7] = await conn.execute(`
    UPDATE inscriptions_sessions i
    JOIN sessions s ON i.sessionId = s.id
    SET i.formationSuivie = s.typeFormation
    WHERE s.typeSession IN ('fco', 'mobilite') AND i.formationSuivie IS NULL
  `);
  console.log(`✅ formationSuivie FCO/Mobilité: ${r7.affectedRows} lignes`);

  // 8. Normaliser formationSuivie dans inscriptions_sessions
  for (const [old, newVal] of normalizeMap) {
    const [r] = await conn.execute('UPDATE inscriptions_sessions SET formationSuivie = ? WHERE formationSuivie = ?', [newVal, old]);
    if (r.affectedRows > 0) console.log(`✅ inscriptions formationSuivie: "${old}" → "${newVal}" (${r.affectedRows} lignes)`);
  }

  // 9. Normaliser typeFormation des sessions
  await conn.execute("UPDATE sessions SET typeFormation = 'FCO Taxi' WHERE typeFormation = 'FCO TAXI'");
  await conn.execute("UPDATE sessions SET typeFormation = 'Mobilité Taxi 75' WHERE typeFormation IN ('Mobilité 75', 'Mobilité Taxi')");
  await conn.execute("UPDATE sessions SET typeFormation = 'Mobilité Taxi 92' WHERE typeFormation = 'Mobilité 92'");
  console.log('✅ typeFormation sessions normalisé');

  // 10. Vérification finale
  const [check1] = await conn.execute('SELECT DISTINCT formation FROM stagiaires WHERE formation IS NOT NULL ORDER BY formation');
  console.log('\n📊 Formations stagiaires:', check1.map(r => r.formation));
  const [check2] = await conn.execute('SELECT DISTINCT formation FROM prospects WHERE formation IS NOT NULL ORDER BY formation');
  console.log('📊 Formations prospects:', check2.map(r => r.formation));
  const [check3] = await conn.execute('SELECT DISTINCT formationSuivie FROM inscriptions_sessions WHERE formationSuivie IS NOT NULL ORDER BY formationSuivie');
  console.log('📊 formationSuivie inscriptions:', check3.map(r => r.formationSuivie));
  const [check4] = await conn.execute('SELECT DISTINCT typeFormation FROM sessions ORDER BY typeFormation');
  console.log('📊 typeFormation sessions:', check4.map(r => r.typeFormation));

  await conn.end();
  console.log('\n✅ Migration terminée avec succès');
}

main().catch(e => { console.error('❌ Erreur:', e.message); process.exit(1); });
