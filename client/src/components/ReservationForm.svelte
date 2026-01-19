<script>
  import { api } from '../lib/api';
  import { createEventDispatcher } from 'svelte';
  import { currentUser } from '../lib/store';
  const dispatch = createEventDispatcher();
  export let guideId;
  let start='', end='', error='';
  let user;
  $: currentUser.subscribe(v => user = v);

  async function reserve(){
    try{
      await api('/reservations', { method:'POST', body: JSON.stringify({ guideId, start, end }) });
      error=''; dispatch('success');
    }catch(e){ error = e?.data?.message || 'Error'; }
  }
</script>

<div class=" space-y-2">
  <input type="datetime-local" class="border border-black rounded p-2 w-full" bind:value={start} />
  <input type="datetime-local" class="border border-black rounded p-2 w-full" bind:value={end} />
  {#if error}<div class="text-red-600 text-sm">{error}</div>{/if}
  <button class="border border-black rounded-lg bg-sky-500/75 hover:bg-sky-500 px-3 py-2" disabled={!user} on:click={reserve}>Reserve</button>
  {#if !user}<div class="text-xs font-bold text-red-600">Please log in to reserve.</div>{/if}
</div>
