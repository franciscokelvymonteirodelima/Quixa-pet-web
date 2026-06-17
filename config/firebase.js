const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

let db = null;

function initFirebase() {
  if (db) return db;

  let credential;
  const serviceAccountPath = process.env.FIREBASE_CREDENTIALS_PATH;

  if (serviceAccountPath) {
    const fullPath = path.resolve(process.cwd(), serviceAccountPath);

    if (!fs.existsSync(fullPath)) {
      console.error(`\n[ERRO FATAL] Arquivo de credenciais do Firebase não encontrado: ${fullPath}`);
      console.error('Defina FIREBASE_CREDENTIALS_PATH no .env ou informe credenciais pelo ambiente.\n');
      process.exit(1);
    }

    const serviceAccount = require(fullPath);
    credential = admin.credential.cert(serviceAccount);
  } else if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

    credential = admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    });
  } else {
    console.error('\n[ERRO FATAL] Nenhuma credencial válida do Firebase encontrada.');
    console.error(
      'Use FIREBASE_CREDENTIALS_PATH ou defina FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL e FIREBASE_PRIVATE_KEY.\n'
    );
    process.exit(1);
  }

  if (!admin.apps.length) {
    admin.initializeApp({ credential });
  }

  db = admin.firestore();
  db.settings({ ignoreUndefinedProperties: true });
  console.log('🔥 Conexão com Firebase Firestore estabelecida com sucesso!');
  return db;
}

module.exports = { initFirebase };
