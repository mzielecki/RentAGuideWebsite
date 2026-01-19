import { writable, derived } from 'svelte/store';
import { getUser, isAdmin as _isAdmin } from './auth';

// store with current logged user
export const currentUser = writable(getUser());

// derived store: true if user is admin
export const isAdmin = derived(currentUser, ($u) => _isAdmin($u));
