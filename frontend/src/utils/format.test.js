import { expect, test } from 'vitest'
import { buildWhatsAppLink, formatRupiah } from './format.js'

test('formatRupiah', () => {
  expect(formatRupiah(1250000000)).toBe('Rp 1.250.000.000')
  expect(formatRupiah(15000000000)).toBe('Rp 15.000.000.000')
})

test('buildWhatsAppLink mengisi pesan dan membuang karakter non-angka', () => {
  expect(buildWhatsAppLink('+62 812-3456-7890', 'Rumah Asri')).toBe(
    'https://wa.me/6281234567890?text=Halo%2C%20saya%20tertarik%20dengan%20Rumah%20Asri%20yang%20Anda%20pasang.',
  )
})
