<script>
  import { api } from '../lib/api';
  import ReservationForm from '../components/ReservationForm.svelte';
  export let id;
  let guide = null, msg='';

  async function load(){ guide = await api(`/guides/${id}`); }
  load();
</script>

{#if guide}
  <div class="space-y-2 max-w-6xl m-auto my-6">
    <h1 class="text-xl font-bold">{guide.name}</h1>
    <div>{guide.country} - {guide.city} - {guide.languages?.join(', ')} - {guide.pricePerHour}/h</div>
    <ReservationForm guideId={guide.id} on:success={() => msg='Reserved!'} />
    {#if msg}<div class="text-green-700 text-sm">{msg}</div>{/if}
  </div>
{:else}
  <div>Loading...</div>
{/if}
