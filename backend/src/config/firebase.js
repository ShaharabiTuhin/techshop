import admin from 'firebase-admin';
let app=null;
export function initFirebase(){
  const {FIREBASE_PROJECT_ID,FIREBASE_CLIENT_EMAIL,FIREBASE_PRIVATE_KEY}=process.env;
  if(!FIREBASE_PROJECT_ID||!FIREBASE_CLIENT_EMAIL||!FIREBASE_PRIVATE_KEY){ console.log('[auth] Firebase Admin not configured -> demo JWT auth active'); return null; }
  if(!admin.apps.length) app=admin.initializeApp({credential:admin.credential.cert({projectId:FIREBASE_PROJECT_ID,clientEmail:FIREBASE_CLIENT_EMAIL,privateKey:FIREBASE_PRIVATE_KEY.replace(/\\n/g,'\n')})});
  console.log('[auth] Firebase Admin ready'); return admin;
}
export const firebaseAdmin=()=>admin.apps.length?admin:null;
