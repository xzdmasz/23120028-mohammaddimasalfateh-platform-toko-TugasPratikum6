// Variable global untuk menyimpan data barang agar bisa di-filter di sisi client
let semuaBarang = [];

function formatRupiah(angka) {
    return Number(angka).toLocaleString('id-ID');
}

// 1. Fungsi untuk menghitung dan menampilkan statistik
function updateStatistik(data) {
    const totalBarang = data.length;
    document.getElementById('stat-total').textContent = totalBarang;

    if (totalBarang > 0) {
        const daftarHarga = data.map(item => parseInt(item.harga));
        const hargaTertinggi = Math.max(...daftarHarga);
        const hargaTerendah = Math.min(...daftarHarga);

        document.getElementById('stat-max').textContent = `Rp ${formatRupiah(hargaTertinggi)}`;
        document.getElementById('stat-min').textContent = `Rp ${formatRupiah(hargaTerendah)}`;
    } else {
        document.getElementById('stat-max').textContent = `Rp 0`;
        document.getElementById('stat-min').textContent = `Rp 0`;
    }
}

// 2. Fungsi untuk menampilkan data ke tabel dan kartu (Mobile)
function renderTabel(data) {
    const tabelBody = document.getElementById('tabel-barang');
    const kartuContainer = document.getElementById('kartu-barang');
    const placeholder = document.getElementById('state-placeholder');
    const countBadge = document.getElementById('count-badge');

    let barisHTML = '';
    let kartuHTML = '';

    if (data.length === 0) {
        tabelBody.innerHTML = '';
        kartuContainer.innerHTML = '';
        placeholder.classList.remove('hidden');
        countBadge.classList.add('hidden');
        return;
    }

    placeholder.classList.add('hidden');
    countBadge.classList.remove('hidden');
    countBadge.textContent = `${data.length} ITEMS`;

    data.forEach((barang, index) => {
        const formattedId = String(barang.id).padStart(3, '0');
        const formattedHarga = formatRupiah(barang.harga);
        
        // Desktop Row
        barisHTML += `
            <tr class="hover:bg-zinc-800/20 transition-colors group animate-fade-in" style="animation-delay: ${index * 40}ms">
                <td class="px-6 py-5">
                    <span class="text-[12px] font-bold text-zinc-600 group-hover:text-zinc-400 transition-colors uppercase tracking-widest">${formattedId}</span>
                </td>
                <td class="px-6 py-5 text-base font-semibold text-zinc-300 group-hover:text-zinc-100 transition-colors">
                    ${barang.nama_barang}
                </td>
                <td class="px-6 py-5 text-right">
                    <span class="text-emerald-500 text-base font-bold tabular-nums">Rp ${formattedHarga}</span>
                </td>
            </tr>
        `;

        // Mobile Card
        kartuHTML += `
            <div class="bg-zinc-900/40 border border-zinc-800/60 p-5 rounded-[24px] flex items-center justify-between group active:scale-[0.98] transition-all animate-fade-in" style="animation-delay: ${index * 40}ms">
                <div class="flex items-center gap-4">
                    <div class="w-12 h-12 rounded-2xl bg-zinc-800/50 flex items-center justify-center text-[11px] font-bold text-zinc-500 border border-zinc-700/30">
                        ${formattedId}
                    </div>
                    <div>
                        <h4 class="text-base font-bold text-zinc-200 group-active:text-white transition-colors">${barang.nama_barang}</h4>
                        <p class="text-[11px] text-zinc-500 font-bold uppercase tracking-widest mt-0.5">Inventory Item</p>
                    </div>
                </div>
                <div class="text-right">
                    <p class="text-sm font-extrabold text-emerald-500">Rp ${formattedHarga}</p>
                </div>
            </div>
        `;
    });

    tabelBody.innerHTML = barisHTML;
    kartuContainer.innerHTML = kartuHTML;
}

// 3. Buat fungsi Async untuk mengambil data dari API
async function ambilDataBarang() {
    try {
        const response = await fetch('../api-toko/get_barang.php');
        const hasil = await response.json();

        if (hasil.status === 'success') {
            semuaBarang = hasil.data.sort((a, b) => parseInt(a.id) - parseInt(b.id));
            renderTabel(semuaBarang);
            updateStatistik(semuaBarang);

            // Update status badge
            const statusBadge = document.getElementById('status-badge');
            statusBadge.innerHTML = `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> <span class="text-[9px] font-bold text-emerald-500/80 uppercase tracking-widest">Online</span>`;
            statusBadge.className = 'flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20';

        } else {
            tampilkanError('API Error');
        }

    } catch (error) {
        console.error('Gagal mengambil data:', error);
        tampilkanError('Connection Failed');
    }
}

// 4. Logika Pencarian (Search)
document.getElementById('pencarian').addEventListener('input', function(e) {
    const keyword = e.target.value.toLowerCase();
    const dataFilter = semuaBarang.filter(item => 
        item.nama_barang.toLowerCase().includes(keyword)
    );
    renderTabel(dataFilter);
});

// 5. Logika Modal
function toggleModal(show) {
    const container = document.getElementById('modal-container');
    const box = document.getElementById('modal-box');
    
    if (show) {
        container.classList.remove('opacity-0', 'pointer-events-none');
        box.classList.remove('translate-y-full', 'sm:scale-95');
        box.classList.add('translate-y-0', 'sm:scale-100');
    } else {
        container.classList.add('opacity-0', 'pointer-events-none');
        box.classList.add('translate-y-full', 'sm:scale-95');
        box.classList.remove('translate-y-0', 'sm:scale-100');
        setTimeout(() => {
            document.getElementById('form-tambah').reset();
        }, 300);
    }
}

// 6. Event Listener Form Tambah Barang
document.getElementById('form-tambah').addEventListener('submit', async function(e) {
    e.preventDefault();

    const namaBarang = document.getElementById('input-nama').value;
    const harga = document.getElementById('input-harga').value;
    
    const btnSubmit = this.querySelector('button[type="submit"]');
    const originalText = btnSubmit.innerHTML;
    btnSubmit.innerHTML = '<span class="flex items-center justify-center gap-2"><svg class="animate-spin h-4 w-4 text-zinc-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Menyimpan...</span>';
    btnSubmit.disabled = true;

    try {
        const response = await fetch('../api-toko/tambah_barang.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nama_barang: namaBarang, harga: harga })
        });

        const hasil = await response.json();

        if (hasil.status === 'success') {
            toggleModal(false);
            ambilDataBarang();
        } else {
            alert('Gagal: ' + hasil.pesan);
        }
    } catch (error) {
        alert('Gagal terhubung ke server.');
    } finally {
        btnSubmit.innerHTML = originalText;
        btnSubmit.disabled = false;
    }
});

function tampilkanError(pesan) {
    const container = window.innerWidth < 640 ? document.getElementById('kartu-barang') : document.getElementById('tabel-barang');
    container.innerHTML = `
        <div class="py-12 text-center w-full col-span-full">
            <p class="text-red-400 text-sm font-medium">${pesan}</p>
            <button onclick="ambilDataBarang()" class="mt-4 text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 transition-all">↻ Retry</button>
        </div>
    `;
}

// Jalankan saat load
ambilDataBarang();

// Registrasi Service Worker (PWA)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(e => console.error(e));
    });
}
