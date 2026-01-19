<script>
  import { api } from '../lib/api';
  import { isAdmin, currentUser } from '../lib/store';

  let list = [];
  
  let _isAdmin = false;
  $: isAdmin.subscribe(v => _isAdmin = v);
  
  let user;
  $: currentUser.subscribe(v => user = v);

  // search inputs (only for admin)
  let qEmail = '';
  let status = '';
  let from = '';
  let to = '';

  async function load(){
    // admin: can view all and filter
    if (_isAdmin) {
      const qs = new URLSearchParams();
      if (qEmail) qs.set('qEmail', qEmail);
      if (status) qs.set('status', status);
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);
      const data = await api('/reservations' + (qs.toString() ? `?${qs}` : ''));
      list = data.items;
    } else {
      // user: only own
      const data = await api('/reservations?userId=me');
      list = data.items;
    }
  }

  async function cancel(id){
    try{ await api(`/reservations/${id}/cancel`, { method:'PATCH' }); await load(); }
    catch(e){ alert(e?.data?.message || 'Error'); }
  }

  async function confirm(id){
    try{ await api(`/reservations/${id}/confirm`, { method:'PATCH' }); await load(); }
    catch(e){ alert(e?.data?.message || 'Error'); }
  }

  function statusBorder(status){
    if(status === 'CONFIRMED') return 'border-green-600 border-2 rounded-lg bg-green-100';
    if(status === 'CANCELLED') return 'border-red-600 border-2 rounded-lg bg-red-100';
    return 'border-yellow-500 border-2 rounded-lg bg-yellow-100'; // NOT_CONFIRMED
  }

  load();
</script>

<div class="space-y-4 max-w-6xl m-auto my-6">
  {#if !user}
    <span class="font-bold flex justify-center items-center py-6">Please log in to see your reservations.</span>
  {/if}
  {#if user && list.length === 0}
    <span class="font-bold flex justify-center items-center py-6">You currently don't have any reservations.</span>
  {/if}
  {#if _isAdmin}
    <!-- search panel for admin -->
    <div class="p-3 grid gap-2 md:grid-cols-5">
      <input class="border border-black rounded-lg p-2" placeholder="User email" bind:value={qEmail} />
      <select class="border border-black rounded-lg p-2" bind:value={status}>
        <option value="">Any status</option>
        <option value="NOT_CONFIRMED">Not confirmed</option>
        <option value="CONFIRMED">Confirmed</option>
        <option value="CANCELLED">Cancelled</option>
      </select>
      <input class="border border-black rounded-lg p-2" type="datetime-local" bind:value={from} />
      <input class="border border-black rounded-lg p-2" type="datetime-local" bind:value={to} />
      <button class="border border-black rounded-lg bg-sky-500/75 hover:bg-sky-500 px-3 py-2" on:click={load}>Search</button>
    </div>
  {/if}

  {#each list as r}
    <div class={`border p-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between ${statusBorder(r.status)}`}>
      <div>
        {#if _isAdmin}
          <div class="text-xs">User: {r.userEmail || r.user?.email}</div>
        {/if}
        <div class="text-sm">Guide #{r.guideId}</div>
        <div class="text-xs">{new Date(r.start).toLocaleString()} → {new Date(r.end).toLocaleString()}</div>
        <div class="text-xs">Status: {r.status} • Total: {r.totalPrice}</div>
      </div>
      <div class="flex gap-2">
        {#if r.status === 'NOT_CONFIRMED'}
          <button class="border border-black rounded-lg bg-gray-300/75 hover:bg-gray-300 px-3 py-1" on:click={()=>confirm(r.id)}>Pay & Confirm</button>
        {/if}
        {#if r.status !== 'CANCELLED' && r.status !== 'CONFIRMED'}
          <button class="border border-black rounded-lg bg-gray-300/75 hover:bg-gray-300 px-3 py-1" on:click={()=>cancel(r.id)}>Cancel</button>
        {/if}
      </div>
    </div>
  {/each}
</div>
