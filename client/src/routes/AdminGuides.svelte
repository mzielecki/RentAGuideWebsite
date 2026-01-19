<script>
  import { api } from '../lib/api';

  let list = [];
  let form = { name:'', country:'Poland', city:'', languages:'pl', pricePerHour:100, description:'' };

  async function load(){ list = (await api('/guides')).items; }

  async function create(){
    const body = { ...form, languages: form.languages.split(',').map(s=>s.trim()) };
    await api('/guides', { method:'POST', body: JSON.stringify(body) });
    form = { name:'', country:'Poland', city:'', languages:'pl', pricePerHour:100, description:'' };
    await load();
  }

  async function del(id){
    await api(`/guides/${id}`, { method:'DELETE' });
    await load();
  }

  // edit helpers
  let editingId = null;
  let edit = { name:'', country:'', city:'', languages:'', pricePerHour:0, description:'' };

  function startEdit(g){
    editingId = g.id;
    edit = {
      name: g.name,
      country: g.country,
      city: g.city,
      languages: (g.languages || []).join(','),
      pricePerHour: g.pricePerHour,
      description: g.description || ''
    };
  }

  async function saveEdit(){
    const body = {
      ...edit,
      languages: edit.languages.split(',').map(s=>s.trim()).filter(Boolean),
      pricePerHour: +edit.pricePerHour
    };
    await api(`/guides/${editingId}`, { method:'PATCH', body: JSON.stringify(body) });
    editingId = null;
    await load();
  }

  function cancelEdit(){
    editingId = null;
  }

  load();
</script>

<div class="space-y-4 max-w-6xl m-auto my-9 text-center">
    <div class="font-semibold">Create guide</div>
    <input class="border border-black rounded-lg p-2 w-full" placeholder="name" bind:value={form.name} />
    <input class="border border-black rounded-lg p-2 w-full" placeholder="country" bind:value={form.country} />
    <input class="border border-black rounded-lg p-2 w-full" placeholder="city" bind:value={form.city} />
    <input class="border border-black rounded-lg p-2 w-full" placeholder="languages (comma)" bind:value={form.languages} />
    <input class="border border-black rounded-lg p-2 w-full" type="number" placeholder="pricePerHour" bind:value={form.pricePerHour} />
    <textarea class="border border-black rounded-lg p-2 w-full" placeholder="description" bind:value={form.description}></textarea>
    <button class="border border-black rounded-lg bg-sky-500/75 hover:bg-sky-500 px-3 py-2" on:click={create}>Create</button>

  <div class="grid gap-2">
    {#each list as g}
      <div class="border border-black rounded-lg p-3 space-y-2">
        {#if editingId === g.id}
          <!-- edit form -->
          <div class="grid gap-2">
            <input class="border border-black rounded-lg p-2" placeholder="name" bind:value={edit.name} />
            <input class="border border-black rounded-lg p-2" placeholder="country" bind:value={edit.country} />
            <input class="border border-black rounded-lg p-2" placeholder="city" bind:value={edit.city} />
            <input class="border border-black rounded-lg p-2" placeholder="languages (comma)" bind:value={edit.languages} />
            <input class="border border-black rounded-lg p-2" type="number" placeholder="pricePerHour" bind:value={edit.pricePerHour} />
            <textarea class="border border-black rounded-lg p-2" placeholder="description" bind:value={edit.description}></textarea>
          </div>
          <div class="flex gap-2">
            <button class="border border-black rounded-lg bg-sky-500/75 hover:bg-sky-500 px-3 py-1" on:click={saveEdit}>Save</button>
            <button class="border border-black rounded-lg bg-sky-500/75 hover:bg-sky-500 px-3 py-1" on:click={cancelEdit}>Cancel</button>
          </div>
        {:else}
          <!-- read-only row -->
          <div class="flex items-center justify-between">
            <div>{g.name} - {g.country} - {g.city} - {g.pricePerHour}/h</div>
            <div class="flex gap-2">
              <button class="border border-black rounded-lg bg-gray-300/75 hover:bg-gray-300 px-3 py-1" on:click={()=>startEdit(g)}>Edit</button>
              <button class="border border-black rounded-lg bg-gray-300/75 hover:bg-gray-300 px-3 py-1" on:click={()=>del(g.id)}>Delete</button>
            </div>
          </div>
        {/if}
      </div>
    {/each}
  </div>
</div>
