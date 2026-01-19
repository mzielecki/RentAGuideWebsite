<script>
  import { currentUser } from '../lib/store';
  import { api } from '../lib/api';
  import { logout } from '../lib/auth';

  let user;
  $: currentUser.subscribe(v => user = v);

  // fields
  let name = user?.name || '';
  let email = user?.email || '';
  let password = '';

  let msg = '', error='';

  async function save(){
    try{
      const payload = {
        name,
        email,
        // only send password if user typed something
        ...(password ? { password } : {})
      };
      const res = await api('/auth/me', { method:'PATCH', body: JSON.stringify(payload) });

      // update local user
      const updated = { ...user, name: res.name, email: res.email };
      localStorage.setItem('user', JSON.stringify(updated));
      currentUser.set(updated);

      msg = 'Saved';
      error = '';
      password = '';
    }catch(e){
      error = e?.data?.message || 'Error';
      msg = '';
    }
  }

  function doLogout(){
    logout();
    currentUser.set(null);
    location.hash = '/';
  }
</script>

<div class="space-y-3 mx-auto w-fit text-center my-6">
  <h2 class="font-semibold">Settings</h2>
  <div class="grid gap-2 max-w-md">
    <!-- name -->
    <input class="border border-black rounded-lg p-2" placeholder="Name" bind:value={name} />
    <!-- email -->
    <input class="border border-black rounded-lg p-2" placeholder="Email" bind:value={email} />
    <!-- password -->
    <input class="border border-black rounded-lg p-2" type="password" placeholder="New password (min 6)" bind:value={password} />
    {#if msg}<div class="text-green-700 text-sm">{msg}</div>{/if}
    {#if error}<div class="text-red-600 text-sm">{error}</div>{/if}
    <button class="border border-black rounded-lg bg-sky-500/75 hover:bg-sky-500 px-3 py-2" on:click={save}>Save</button>
  </div>

  <div>
    <button class="border border-black rounded-lg bg-gray-300/75 hover:bg-gray-300 px-3 py-2" on:click={doLogout}>Log out</button>
  </div>
</div>
