const demoIds=new Set(['demo-admin','demo-customer']);

export function isDemoIdentity(user){
  return user?.demo===true||demoIds.has(String(user?.id||user?._id||''));
}
