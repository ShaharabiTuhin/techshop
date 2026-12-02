import mongoose from 'mongoose';
export let dbConnected=false;
export async function connectDB(uri){
  if(!uri){ console.log('[db] No MONGODB_URI -> using in-memory demo store'); return false; }
  try{ await mongoose.connect(uri,{serverSelectionTimeoutMS:3500}); dbConnected=true; console.log('[db] MongoDB connected'); return true; }
  catch(e){ console.log('[db] MongoDB not reachable -> using in-memory demo store:', e.message); return false; }
}
