<script>
  import { login } from '../lib/auth';
  import { currentUser } from '../lib/store';

  let email='', password='', error='';
  let rEmail='', rPassword='', rName='', rMsg='', rError='';

  async function submitLogin(){
    try{
      const u = await login(email,password);
      currentUser.set(u);
      location.hash='/';
    }catch(e){ error = e?.data?.message || 'Login failed'; }
  }

  async function submitRegister(){
    try{
      await fetch((import.meta.env.VITE_API_BASE || 'http://localhost:4000/api') + '/auth/register', {
        method:'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ email: rEmail, password: rPassword, name: rName })
      }).then(async r=>{ if(!r.ok) throw { data: await r.json() }; });
      rMsg = 'Registered. You can login now.'; rError = '';
    }catch(e){ rError = e?.data?.message || 'Registration failed'; rMsg = ''; }
  }
</script>

<div class="grid gap-4 md:grid-cols-4 text-center my-6">
  <div class="space-y-2 col-start-2">
    <h2 class="font-semibold">Log in</h2>
    <input class="border border-black rounded-lg p-2 w-full" placeholder="email" bind:value={email} />
    <input class="border border-black rounded-lg p-2 w-full" type="password" placeholder="password" bind:value={password} />
    {#if error}<div class="text-red-600 text-sm">{error}</div>{/if}
    <button class="border border-black rounded-lg bg-sky-500/75 hover:bg-sky-500 px-3 py-2" on:click={submitLogin}>Log in</button>
  </div>

  <div class="space-y-2">
    <h2 class="font-semibold">Register</h2>
    <input class="border border-black rounded-lg p-2 w-full" placeholder="name" bind:value={rName} />
    <input class="border border-black rounded-lg p-2 w-full" placeholder="email" bind:value={rEmail} />
    <input class="border border-black rounded-lg p-2 w-full" type="password" placeholder="password" bind:value={rPassword} />
    {#if rError}<div class="text-red-600 text-sm">{rError}</div>{/if}
    {#if rMsg}<div class="text-green-700 text-sm">{rMsg}</div>{/if}
    <button class="border border-black rounded-lg bg-sky-500/75 hover:bg-sky-500 px-3 py-2" on:click={submitRegister}>Create account</button>
  </div>
</div>
