import mongoose from 'mongoose';
export let dbConnected=false;
let connectionPromise=null;
export async function connectDB(uri){
  if(!uri){ console.log('[db] No MONGODB_URI -> using in-memory demo store'); return false; }
  if(mongoose.connection.readyState===1){ dbConnected=true; return true; }
  if(connectionPromise) return connectionPromise;
  connectionPromise=mongoose.connect(uri,{serverSelectionTimeoutMS:3500})
    .then(()=>{ dbConnected=true; console.log('[db] MongoDB connected'); return true; })
    .catch(error=>{ dbConnected=false; console.log('[db] MongoDB not reachable -> using in-memory demo store:',error.message); return false; })
    .finally(()=>{ if(!dbConnected) connectionPromise=null; });
  return connectionPromise;
}
