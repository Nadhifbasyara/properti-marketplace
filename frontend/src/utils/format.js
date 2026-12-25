const rupiahFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

export function formatRupiah(n) {
  // Intl memakai spasi tak-putus (U+00A0) setelah "Rp"; samakan jadi spasi biasa.
  return rupiahFormatter.format(n).replace(/\s/g, ' ')
}

export function buildWhatsAppLink(phone, listingTitle) {
  const digits = phone.replace(/\D/g, '')
  const message = `Halo, saya tertarik dengan ${listingTitle} yang Anda pasang.`
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
