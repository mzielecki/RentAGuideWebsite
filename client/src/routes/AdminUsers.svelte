<script>
  import { api } from '../lib/api';
  let list = [], qemail='';
  async function load(){
    const qs = qemail ? ('?email=' + encodeURIComponent(qemail)) : '';
    const data = await api('/users'+qs);
    list = data.items;
  }
  async function toggle(u){
    await api('/users/'+u.id, { method:'PATCH', body: JSON.stringify({ isActive: !u.isActive }) });
    await load();
  }
  async function promote(u){
    await api('/users/'+u.id+'/roles', { method:'POST', body: JSON.stringify({ roles: ['ADMIN','USER'] }) });
    await load();
  }
  load();
</script>

<div class="space-y-3 max-w-6xl m-auto my-9 text-center">
  <div class="flex gap-2">
    <input class="border border-black rounded-lg p-2" placeholder="Search email" bind:value={qemail} on:input={load} />
  </div>

  {#each list as u}
    <div class="border border-black rounded-lg p-3 flex items-center justify-between">
      <div>{u.email} - {u.roles.join(', ')} - active: {u.isActive ? 'yes':'no'}</div>
      <div class="flex gap-2">
        <button class="border border-black rounded-lg bg-gray-300/75 hover:bg-gray-300 px-3 py-1" on:click={()=>toggle(u)}>{u.isActive ? 'Deactivate':'Activate'}</button>
        <button class="border border-black rounded-lg bg-gray-300/75 hover:bg-gray-300 px-3 py-1" on:click={()=>promote(u)}>Make Admin</button>
      </div>
    </div>
  {/each}
</div>
