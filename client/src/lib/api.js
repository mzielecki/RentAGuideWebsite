const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';

export async function api(path, opts = {}){
  const token = localStorage.getItem('token');
  const headers = { 'Content-Type':'application/json', ...(opts.headers||{}) };
  if(token) headers.Authorization = 'Bearer ' + token;
  const res = await fetch(BASE + path, { ...opts, headers });
  let data = null;
  try { data = await res.json(); } catch {}
  if(!res.ok) throw { status: res.status, data };
  return data;
}
