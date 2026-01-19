<script>
  import { api } from '../lib/api';
  import GuideCard from '../components/GuideCard.svelte';

  let items = [];
  let q = { country:'', city:'', language:'', minPrice:'', maxPrice:'' };

  async function load(){
    const qs = new URLSearchParams();
    Object.entries(q).forEach(([k,v])=> (v!=='' && v!=null) && qs.set(k, v));
    const data = await api('/guides?'+qs.toString());
    items = data.items;
  }

  function connectSSE(){
    const base = (import.meta.env.VITE_API_BASE || 'http://localhost:4000/api').replace('/api','');
    const ev = new EventSource(base + '/inventory/stream');
    ev.onmessage = () => load();
  }

  load();
  connectSSE();
</script>

<div class="space-y-4 my-9 max-w-6xl m-auto">
  <div class="flex gap-4 flex-wrap w-[1065px] m-auto">
    <input class="border border-black rounded-lg p-2" placeholder="Country" bind:value={q.country} on:input={load}/>
    <input class="border border-black rounded-lg p-2" placeholder="City" bind:value={q.city} on:input={load}/>
    <input class="border border-black rounded-lg p-2" placeholder="Language" bind:value={q.language} />
    <input class="border border-black rounded-lg p-2" placeholder="Min price" bind:value={q.minPrice} type="number" on:input={load}/>
    <input class="border border-black rounded-lg p-2" placeholder="Max price" bind:value={q.maxPrice} type="number" on:input={load}/>
</div>

  <div class="grid gap-6 lg:grid-cols-2 xl:grid-cols-3 lg:w-[800px] xl:w-[1150px] w-[368px] md:w-[368px] py-5 m-auto">
  {#each items as g}
    <GuideCard {g} />
  {/each}
</div>

</div>
