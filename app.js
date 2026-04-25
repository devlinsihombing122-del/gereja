// Data storage
let wartaData = [];
let renunganData = [];
let galeriData = [];
let sintuaData = [];
let wijkData = [];
let wartaPage = 1;
const wartaPerPage = 5;
let isAdminLoggedIn = false;

// Sintua data
const sintuaList = [
    { nama: "C.St. Elfida Simarmata", jabatan: "Pendamping Remaja", tanggal: "-" },
    { nama: "C.St. Nurneni Simanjuntak", jabatan: "Pendamping Naposobulung", tanggal: "-" },
    { nama: "C.St. Walson Jhon Ferry Sidabutar", jabatan: "-", tanggal: "-" },
    { nama: "St. Bicar Franki L. Manurung", jabatan: "-", tanggal: "7 September 2014" },
    { nama: "St. Gifson Kurniawan Sidabutar", jabatan: "Ketua Dewan Koinonia", tanggal: "7 Agustus 2022" },
    { nama: "St. Janter Siagian, ST", jabatan: "Ketua Dewan Marturia", tanggal: "25 Oktober 2009" },
    { nama: "St. Kariaman Bakara", jabatan: "Ketua Parartaon", tanggal: "1 Mei 2011" },
    { nama: "St. K. Bakkara", jabatan: "-", tanggal: "-" },
    { nama: "St. Luhut Nababan", jabatan: "Anggota Diakonia", tanggal: "7 Agustus 2022" },
    { nama: "St. Manungkus Nababan", jabatan: "Paniroi Parompuan", tanggal: "13 Desember 2009" },
    { nama: "St. Parlin Silalahi", jabatan: "Anggota Audit Huria", tanggal: "6 April 2008" },
    { nama: "St. Pinondang P. Situmorang", jabatan: "-", tanggal: "7 September 2014" },
    { nama: "St. Robert Manurung", jabatan: "Anggota Parartaon", tanggal: "7 September 2014" },
    { nama: "St. Saroha Lumbantoruan", jabatan: "-", tanggal: "7 September 2014" },
    { nama: "St. Thamrin Nababan, S.Th", jabatan: "Sekretaris & Bendahara Huria", tanggal: "11 Maret 2018" },
    { nama: "St. Timbul P. Sitorus", jabatan: "-", tanggal: "6 April 2008" },
    { nama: "St. T. Nababan, S.Th", jabatan: "-", tanggal: "-" },
    { nama: "St. T. Nababan, S.Th", jabatan: "-", tanggal: "-" },
    { nama: "St. Tohap Cuanli Purba", jabatan: "Ketua Dewan Diakonia", tanggal: "7 September 2014" },
    { nama: "St. Wilianto Sitorus, ST", jabatan: "Ketua Badan Audit", tanggal: "11 Maret 2018" }
];

// Wijk data
const wijkList = [
    { nama: "Wijk 01", subNama: "Antiokhia", warna: "from-blue-500 to-blue-600" },
    { nama: "Wijk 02", subNama: "Tessalonika 1", warna: "from-green-500 to-green-600" },
    { nama: "Wijk 03", subNama: "Pniel", warna: "from-purple-500 to-purple-600" },
    { nama: "Wijk 04", subNama: "Philadelphia", warna: "from-yellow-500 to-yellow-600" },
    { nama: "Wijk 05", subNama: "Tessalonika 2", warna: "from-red-500 to-red-600" }
];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadData();
    initializeDarkMode();
    initializeMobileMenu();
    initializeSearchAndFilter();
    renderSintuaTable();
    renderWijkGrid();
});

// Load data from JSON files
async function loadData() {
    try {
        const wartaResponse = await fetch('data/warta.json');
        wartaData = await wartaResponse.json();
        
        const renunganResponse = await fetch('data/renungan.json');
        renunganData = await renunganResponse.json();
        
        const galeriResponse = await fetch('data/galeri.json');
        galeriData = await galeriResponse.json();
        
        renderWarta();
        renderRenungan();
        renderGaleri();
    } catch (error) {
        console.error('Error loading data:', error);
        // Use default data if files don't exist
        wartaData = [];
        renunganData = [];
        galeriData = [];
    }
}

// Dark mode
function initializeDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    const html = document.documentElement;
    
    // Check for saved preference
    if (localStorage.getItem('darkMode') === 'true' || 
        (!localStorage.getItem('darkMode') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        html.classList.add('dark');
    }
    
    darkModeToggle.addEventListener('click', () => {
        html.classList.toggle('dark');
        localStorage.setItem('darkMode', html.classList.contains('dark'));
    });
}

// Mobile menu
function initializeMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });
    
    // Close menu when clicking a link
    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
        });
    });
}

// Search and filter
function initializeSearchAndFilter() {
    const searchInput = document.getElementById('searchWarta');
    const filterSelect = document.getElementById('filterKategori');
    
    searchInput.addEventListener('input', renderWarta);
    filterSelect.addEventListener('change', renderWarta);
}

// Render Warta Jemaat
function renderWarta() {
    const container = document.getElementById('wartaList');
    const searchTerm = document.getElementById('searchWarta').value.toLowerCase();
    const filterKategori = document.getElementById('filterKategori').value;
    
    let filteredWarta = wartaData.filter(warta => {
        const matchesSearch = warta.judul.toLowerCase().includes(searchTerm) || 
                              warta.isi.toLowerCase().includes(searchTerm);
        const matchesFilter = !filterKategori || warta.kategori === filterKategori;
        return matchesSearch && matchesFilter;
    });
    
    // Sort by date (newest first)
    filteredWarta.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
    
    // Pagination
    const startIndex = 0;
    const endIndex = wartaPerPage;
    const displayedWarta = filteredWarta.slice(startIndex, endIndex);
    
    if (displayedWarta.length === 0) {
        container.innerHTML = `
            <div class="text-center py-12">
                <p class="text-gray-500 dark:text-gray-400">Tidak ada warta yang ditemukan.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = displayedWarta.map(warta => `
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 card-hover fade-in">
            <div class="flex items-center justify-between mb-4">
                <span class="px-3 py-1 rounded-full text-sm font-medium ${getKategoriColor(warta.kategori)}">
                    ${warta.kategori.charAt(0).toUpperCase() + warta.kategori.slice(1)}
                </span>
                <span class="text-sm text-gray-500 dark:text-gray-400">${formatDate(warta.tanggal)}</span>
            </div>
            <h3 class="font-serif text-xl font-bold mb-3 text-primary dark:text-blue-400">${warta.judul}</h3>
            <div class="text-gray-600 dark:text-gray-300 whitespace-pre-line mb-4">${warta.isi}</div>
            ${warta.file ? `
                <a href="${warta.file}" target="_blank" class="inline-flex items-center text-primary hover:text-blue-700 font-medium">
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                    </svg>
                    Download File
                </a>
            ` : ''}
        </div>
    `).join('');
    
    // Show/hide load more button
    const loadMoreBtn = document.getElementById('loadMoreWarta');
    loadMoreBtn.style.display = filteredWarta.length > wartaPerPage ? 'inline-block' : 'none';
}

// Get category color
function getKategoriColor(kategori) {
    const colors = {
        ibadah: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
        pengumuman: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
        kegiatan: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
        keuangan: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
    };
    return colors[kategori] || 'bg-gray-100 text-gray-800';
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('id-ID', options);
}

// Render Sintua Table
function renderSintuaTable() {
    const container = document.getElementById('sintuaTable');
    container.innerHTML = sintuaList.map(sintua => `
        <tr class="hover:bg-gray-50 dark:hover:bg-gray-800 transition">
            <td class="px-6 py-4 font-medium">${sintua.nama}</td>
            <td class="px-6 py-4">${sintua.jabatan}</td>
            <td class="px-6 py-4 text-gray-500 dark:text-gray-400">${sintua.tanggal}</td>
        </tr>
    `).join('');
}

// Render Wijk Grid
function renderWijkGrid() {
    const container = document.getElementById('wijkGrid');
    container.innerHTML = wijkList.map(wijk => `
        <div class="bg-gradient-to-br ${wijk.warna} rounded-lg shadow-lg p-6 text-white card-hover fade-in">
            <h3 class="font-serif text-2xl font-bold mb-2">${wijk.nama}</h3>
            <p class="text-lg opacity-90">${wijk.subNama}</p>
        </div>
    `).join('');
}

// Render Galeri
function renderGaleri() {
    const container = document.getElementById('galeriGrid');
    
    if (galeriData.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12">
                <p class="text-gray-500 dark:text-gray-400">Belum ada foto/video di galeri.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = galeriData.map(item => `
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden card-hover fade-in">
            ${item.tipe === 'video' ? `
                <div class="aspect-video bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <svg class="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                </div>
            ` : `
                <div class="aspect-video bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <svg class="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                </div>
            `}
            <div class="p-4">
                <h4 class="font-semibold mb-2">${item.judul}</h4>
                <p class="text-sm text-gray-500 dark:text-gray-400">${formatDate(item.tanggal)}</p>
            </div>
        </div>
    `).join('');
}

// Render Renungan
function renderRenungan() {
    const container = document.getElementById('renunganGrid');
    
    if (renunganData.length === 0) {
        container.innerHTML = `
            <div class="col-span-full text-center py-12">
                <p class="text-gray-500 dark:text-gray-400">Belum ada renungan.</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = renunganData.map(renungan => `
        <div class="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 card-hover fade-in">
            <div class="flex items-center mb-4">
                <div class="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                    ${renungan.penulis.charAt(0)}
                </div>
                <div class="ml-4">
                    <h4 class="font-semibold text-primary dark:text-blue-400">${renungan.judul}</h4>
                    <p class="text-sm text-gray-500 dark:text-gray-400">${formatDate(renungan.tanggal)}</p>
                </div>
            </div>
            <p class="text-gray-600 dark:text-gray-300 line-clamp-4 mb-4">${renungan.isi}</p>
            <p class="text-sm text-gray-500 dark:text-gray-400">Oleh: ${renungan.penulis}</p>
        </div>
    `).join('');
}

// Load more warta
document.getElementById('loadMoreWarta').addEventListener('click', () => {
    wartaPage++;
    renderWarta();
});
