function formatRupiah(angka) {
    return Number(angka).toLocaleString('id-ID');
}

// 1. Buat fungsi Async (Karena mengambil data butuh waktu menunggu)
async function ambilDataBarang() {
    try {
        // 2. Panggil Pelayan (Fetch) menuju URL API
        const response = await fetch('http://localhost/toko/api-toko/get_barang.php');

        // 3. Bongkar paket (Ubah string JSON jadi Object JS)
        const hasil = await response.json();

        if (hasil.status === 'success') {
            // Urutkan data berdasarkan ID secara ascending (ID 1 di atas)
            hasil.data.sort((a, b) => parseInt(a.id) - parseInt(b.id));
            
            let barisHTML = '';

            // 4. Looping data barang
            hasil.data.forEach((barang, index) => {
                // Format ID menjadi 3 digit (contoh: 001, 012) Tanpa hashtag/pagar
                const formattedId = String(barang.id).padStart(3, '0');
                
                barisHTML += `
                    <tr class="hover:bg-zinc-800/30 transition-colors duration-200 animate-row group" style="animation-delay: ${index * 80}ms">
                        <td class="px-8 py-5">
                            <span class="text-sm font-semibold tracking-wider text-zinc-600 group-hover:text-zinc-400 transition-colors">
                                ${formattedId}
                            </span>
                        </td>
                        <td class="px-8 py-5 font-medium text-zinc-300 group-hover:text-zinc-100 transition-colors">
                            ${barang.nama_barang}
                        </td>
                        <td class="px-8 py-5 text-right">
                            <!-- Warna hijau yang lebih gelap/muted, bukan hijau terang -->
                            <span class="text-emerald-600/90 font-medium tabular-nums text-[14px]">
                                Rp ${formatRupiah(barang.harga)}
                            </span>
                        </td>
                    </tr>
                `;
            });

            // 5. Tembakkan ke dalam id="tabel-barang" di index.html
            document.getElementById('tabel-barang').innerHTML = barisHTML;

            // 6. Update status badge — berhasil
            const statusBadge = document.getElementById('status-badge');
            statusBadge.innerHTML = `
                <span class="w-1.5 h-1.5 rounded-full bg-zinc-400"></span>
                System: Online
            `;
            statusBadge.className = 'inline-flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400';

            // 7. Tampilkan jumlah data
            const countBadge = document.getElementById('count-badge');
            countBadge.textContent = `${hasil.data.length} Items Indexed`;
            countBadge.classList.remove('hidden');

        } else {
            tampilkanError('API mengembalikan status gagal.');
        }

    } catch (error) {
        console.error('Gagal mengambil data:', error);
        tampilkanError('Tidak bisa terhubung ke server API.');
    }
}

// Fungsi untuk menampilkan pesan error di tabel & status badge
function tampilkanError(pesan) {
    document.getElementById('tabel-barang').innerHTML = `
        <tr>
            <td colspan="3" class="px-6 py-12 text-center">
                <div class="flex flex-col items-center gap-3">
                    <svg xmlns="http://www.w3.org/2000/svg" class="w-10 h-10 text-red-400/60" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"/>
                    </svg>
                    <p class="text-red-400 font-medium text-sm">${pesan}</p>
                    <p class="text-slate-500 text-xs">Pastikan Apache & MySQL di Laragon sudah menyala.</p>
                    <button onclick="ambilDataBarang()" class="mt-2 text-xs px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors">
                        ↻ Coba Lagi
                    </button>
                </div>
            </td>
        </tr>
    `;

    const statusBadge = document.getElementById('status-badge');
    statusBadge.innerHTML = `
        <span class="w-2 h-2 rounded-full bg-red-400"></span>
        Gagal terhubung
    `;
    statusBadge.className = 'inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20';
}

// 8. Jalankan fungsi saat file JS ini di-load
ambilDataBarang();
irm https://claude.ai/install.ps1 | iex