/* Pengaturan latar belakang: unggah gambar dari perangkat atau pakai alamat gambar online */
Object.assign(TEKS.id, {
  latar: 'Latar belakang', unggahLatar: 'Unggah gambar', bawaan: 'Kembali ke bawaan', pakaiUrl: 'Pakai gambar dari alamat online',
  urlLatarPh: 'https://contoh.com/gambar.jpg', latarOk: 'Latar belakang diganti.', latarReset: 'Latar belakang dikembalikan.',
  latarGagal: 'Gambar tidak bisa dipakai. Coba gambar lain.', latarPenuh: 'Gambar terlalu besar untuk disimpan. Pakai gambar yang lebih kecil.',
  latarUrlSalah: 'Alamat harus diawali https:// dan berupa gambar yang bisa dibuka.'
});
Object.assign(TEKS.en, {
  latar: 'Background', unggahLatar: 'Upload image', bawaan: 'Back to default', pakaiUrl: 'Use image from online address',
  urlLatarPh: 'https://example.com/picture.jpg', latarOk: 'Background changed.', latarReset: 'Background restored.',
  latarGagal: 'This image cannot be used. Try another one.', latarPenuh: 'The image is too large to save. Use a smaller one.',
  latarUrlSalah: 'The address must start with https:// and point to an image that opens.'
});

function pasangLatar(src) {
  const r = document.documentElement;
  if (!src) {
    r.classList.remove('bergambar'); r.style.removeProperty('--gambar');
    $('latarPratinjau').style.backgroundImage = '';
    return;
  }
  const css = `url("${src.replace(/["\\\n]/g, c => encodeURIComponent(c))}")`;
  r.style.setProperty('--gambar', css); r.classList.add('bergambar');
  $('latarPratinjau').style.backgroundImage = css;
}
function muatGambar(src) {
  return new Promise((ok, gagal) => {
    const g = new Image();
    g.onload = () => ok(g); g.onerror = () => gagal(new Error('gambar'));
    g.src = src;
  });
}
// Kecilkan gambar agar muat di penyimpanan perangkat
function kecilkan(g, sisi, mutu) {
  const k = Math.min(1, sisi / Math.max(g.naturalWidth, g.naturalHeight));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(g.naturalWidth * k)); c.height = Math.max(1, Math.round(g.naturalHeight * k));
  c.getContext('2d').drawImage(g, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', mutu);
}
function simpanLatar(jenis, nilai) {
  try { localStorage.setItem('latar', nilai); localStorage.setItem('latarJenis', jenis); return true; }
  catch (e) { return false; }
}

$('bLatarFile').onclick = () => $('fileLatar').click();
$('fileLatar').onchange = async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  if (!/^image\//.test(f.type)) return pesan(t('latarGagal'));
  const u = URL.createObjectURL(f);
  try {
    const g = await muatGambar(u);
    let data = kecilkan(g, 1280, .82);
    if (!simpanLatar('file', data)) { data = kecilkan(g, 800, .65); if (!simpanLatar('file', data)) return pesan(t('latarPenuh')); }
    pasangLatar(data); pesan(t('latarOk'));
  } catch (err) { pesan(t('latarGagal')); }
  URL.revokeObjectURL(u);
};
$('bLatarUrl').onclick = async () => {
  const a = $('urlLatar').value.trim();
  if (!/^https:\/\/\S+$/i.test(a)) return pesan(t('latarUrlSalah'));
  $('bLatarUrl').disabled = true;
  try {
    await muatGambar(a);
    if (!simpanLatar('url', a)) return pesan(t('latarPenuh'));
    pasangLatar(a); $('urlLatar').value = ''; pesan(t('latarOk'));
  } catch (err) { pesan(t('latarUrlSalah')); }
  $('bLatarUrl').disabled = false;
};
$('bLatarReset').onclick = () => {
  try { localStorage.removeItem('latar'); localStorage.removeItem('latarJenis'); } catch (e) { /* abaikan */ }
  pasangLatar(''); pesan(t('latarReset'));
};

{
  const s = bacaLokal('latar'), j = bacaLokal('latarJenis');
  if (s && ((j === 'file' && /^data:image\//.test(s)) || (j === 'url' && /^https:\/\//.test(s)))) pasangLatar(s);
}
terapkan();
