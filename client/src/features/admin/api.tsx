export async function apiFetch(url: string, init?: RequestInit) {
  const res = await fetch(url, init)

  if (res.status === 401) {
    window.location.href = '/admin/login'
    throw new Error('Unauthorized')
  }

  return res
}