<script> export let g; </script>
<div class="border-2 p-3 w-[368px] border-black rounded-lg bg-blue-300/75">
  <div class="text-lg font-semibold">{g.name} — {g.city}</div>
  <div class="text-sm">Country: {g.country}</div>
  <div class="text-sm">Languages: {g.languages?.join(', ')}</div>
  <div class="text-sm">Price/h: {g.pricePerHour} pln</div>
  <button class="mt-2 border border-black rounded-lg bg-sky-500/75 hover:bg-sky-500 px-3 py-1" on:click={() => location.hash = `/guides/${g.id}`}>View</button>
</div>
