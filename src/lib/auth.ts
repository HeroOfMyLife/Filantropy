import { getSupabaseClient } from './supabase'

// Get the current logged-in user
export async function getCurrentUser() {
  const { data: { user } } = await getSupabaseClient().auth.getUser()
  return user
}

// Log out the user
export async function logout() {
  await getSupabaseClient().auth.signOut()
}

// Check if user is logged in
export async function isAuthenticated() {
  const user = await getCurrentUser()
  return user !== null
}