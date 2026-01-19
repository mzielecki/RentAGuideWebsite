<script>
  import Router from './routes/Router.svelte';
  import { currentUser, isAdmin } from './lib/store';

  let user;
  $: currentUser.subscribe(v => user = v);

  let _isAdmin = false;
  $: isAdmin.subscribe(v => _isAdmin = v);

  const displayName = () =>
    (user?.name && user.name.trim()) ? user.name : (user?.email || '');
</script>

<div class="p-5 space-y-4 bg-sky-500/75 shadow-lg">
  <nav class="flex gap-10 items-center max-w-6xl m-auto">
    <a href="#/" class="font-bold">Przewodnik.pl</a>
    <!-- Public links -->
    <a href="#/" class="hover:bg-sky-500 p-2 rounded-2xl">Guides</a>
    <a href="#/me/reservations" class="hover:bg-sky-500 p-2 rounded-2xl">My Reservations</a>

    {#if _isAdmin}
      <a href="#/admin/guides" class="hover:bg-sky-500 p-2 rounded-2xl">Admin Guides</a>
      <a href="#/admin/users" class="hover:bg-sky-500 p-2 rounded-2xl">Admin Users</a>
    {/if}

    <span class="ml-auto"></span>

    <!-- Only show when logged in -->
    {#if user}
      <span>Logged in as: <strong>{displayName()}</strong></span>
      <a href="#/settings" class="hover:bg-sky-500 p-2 rounded-2xl">Settings</a>
    {:else}
      <a href="#/login" class="hover:bg-sky-500 p-2 rounded-2xl">Log in</a>
    {/if}
  </nav>
</div>

<!-- Banner -->
<div class="bg-white">
  <div class="flex justify-center overflow-hidden">
    <img
      src="/src/assets/main.png"
      alt="Main banner"
      class="w-[1280px] h-auto shrink-0 block object-contain"
    />
  </div>
</div>

<Router />
