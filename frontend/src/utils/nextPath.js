// `next` datang dari URL, jadi bisa diisi siapa saja. Hanya alamat di dalam
// website ini yang boleh diikuti ('//jahat.com' juga dianggap alamat luar oleh browser).
export function getNextPath(searchParams) {
  const next = searchParams.get('next')
  return next && /^\/(?![/\\])/.test(next) ? next : '/'
}
