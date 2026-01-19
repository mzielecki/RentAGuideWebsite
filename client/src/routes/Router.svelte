<script>
  import Login from './Login.svelte';
  import Settings from './Settings.svelte';
  import Guides from './Guides.svelte';
  import GuideDetail from './GuideDetail.svelte';
  import MyReservations from './MyReservations.svelte';
  import AdminGuides from './AdminGuides.svelte';
  import AdminUsers from './AdminUsers.svelte';
  import { currentUser, isAdmin } from '../lib/store';

  let route = location.hash.slice(1) || '/';
  const onHash = () => route = location.hash.slice(1) || '/';
  window.addEventListener('hashchange', onHash);

  let user;
  $: currentUser.subscribe(v => user = v);
  let admin = false;
  $: isAdmin.subscribe(v => admin = v);
</script>

{#if route === '/'}
  <Guides />
{:else if route.startsWith('/guides/')}
  <GuideDetail id={route.split('/')[2]} />
{:else if route === '/me/reservations'}
  <MyReservations />
{:else if route === '/admin/guides'}
  {#if admin}<AdminGuides />{:else}<div class="p-4">No access</div>{/if}
{:else if route === '/admin/users'}
  {#if admin}<AdminUsers />{:else}<div class="p-4">No access</div>{/if}
{:else if route === '/settings'}
  {#if user}<Settings />{:else}<div class="p-4">Please log in</div>{/if}
{:else if route === '/login'}
  <Login />
{:else}
  <div class="p-4">Not found</div>
{/if}
