// Admin credentials
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'hkbp123';

// Data storage
let wartaData = [];
let renunganData = [];
let galeriData = [];
let activities = [];

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    checkLoginStatus();
    initializeForms();
});

// Check if user is already logged in
function checkLoginStatus() {
    const isLoggedIn = localStorage.getItem('adminLoggedIn');
    if (isLoggedIn === 'true') {
        showDashboard();
    }
}

// Login form
document.getElementById('loginForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const username = document.getElementById('adminUsername').value;
    const password = document.getElementById('adminPassword').value;
    
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        localStorage.setItem('adminLoggedIn', 'true');
        localStorage.setItem('adminUsername', username);
        showDashboard();
        addActivity('Login berhasil', 'Admin login ke dashboard');
    } else {
        alert('Username atau password salah!');
    }
});

// Logout
document.getElementById('logoutBtn').addEventListener('click', function() {
    localStorage.removeItem('adminLoggedIn');
    localStorage.removeItem('adminUsername');
    showLogin();
    addActivity('Logout', 'Admin logout dari dashboard');
});

// Show dashboard
function showDashboard() {
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('dashboardPage').classList.remove('hidden');
    document.getElementById('welcomeUser').textContent = `Halo, ${localStorage.getItem('adminUsername')}`;
    loadData();
}

// Show login
function showLogin() {
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('dashboardPage').classList.add('hidden');
    document.getElementById('loginForm').reset();
}

// Load data from JSON files
async function loadData() {
    try {
        const wartaResponse = await fetch('data/warta.json');
        wartaData = await wartaResponse.json();
        
        const renunganResponse = await fetch('data/renungan.json');
        renunganData = await renunganResponse.json();
        
        const galeriResponse = await fetch('data/galeri.json');
        galeriData = await galeriResponse.json();
        
        updateStats();
    } catch (error) {
        console.error('Error loading data:', error);
        wartaData = [];
        renunganData = [];
        galeriData = [];
    }
}

// Update statistics
function updateStats() {
    document.getElementById('totalWarta').textContent = wartaData.length;
    document.getElementById('totalGaleri').textContent = galeriData.length;
    document.getElementById('totalRenungan').textContent = renunganData.length;
}

// Initialize upload forms
function initializeForms() {
    // Upload Warta
    document.getElementById('uploadWartaForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const judul = document.getElementById('wartaJudul').value;
        const kategori = document.getElementById('wartaKategori').value;
        const isi = document.getElementById('wartaIsi').value;
        const fileInput = document.getElementById('wartaFile');
        
        const newWarta = {
            id: wartaData.length + 1,
            judul: judul,
            tanggal: new Date().toISOString().split('T')[0],
            kategori: kategori,
            isi: isi,
            file: fileInput.files[0] ? `uploads/warta/${fileInput.files[0].name}` : null
        };
        
        wartaData.unshift(newWarta);
        await saveData('warta', wartaData);
        updateStats();
        addActivity('Upload Warta', `Warta "${judul}" berhasil diupload`);
        alert('Warta berhasil diupload!');
        e.target.reset();
    });
    
    // Upload Galeri
    document.getElementById('uploadGaleriForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const judul = document.getElementById('galeriJudul').value;
        const deskripsi = document.getElementById('galeriDeskripsi').value;
        const fileInput = document.getElementById('galeriFile');
        
        const newGaleri = {
            id: galeriData.length + 1,
            judul: judul,
            tanggal: new Date().toISOString().split('T')[0],
            tipe: fileInput.files[0].type.startsWith('video') ? 'video' : 'foto',
            file: `uploads/galeri/${fileInput.files[0].name}`,
            deskripsi: deskripsi || judul
        };
        
        galeriData.unshift(newGaleri);
        await saveData('galeri', galeriData);
        updateStats();
        addActivity('Upload Galeri', `Galeri "${judul}" berhasil diupload`);
        alert('Galeri berhasil diupload!');
        e.target.reset();
    });
    
    // Upload Renungan
    document.getElementById('uploadRenunganForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const judul = document.getElementById('renunganJudul').value;
        const isi = document.getElementById('renunganIsi').value;
        const penulis = document.getElementById('renunganPenulis').value;
        
        const newRenungan = {
            id: renunganData.length + 1,
            judul: judul,
            tanggal: new Date().toISOString().split('T')[0],
            isi: isi,
            penulis: penulis
        };
        
        renunganData.unshift(newRenungan);
        await saveData('renungan', renunganData);
        updateStats();
        addActivity('Upload Renungan', `Renungan "${judul}" berhasil diupload`);
        alert('Renungan berhasil diupload!');
        e.target.reset();
    });
}

// Save data to JSON file (Note: This requires a backend server in production)
async function saveData(type, data) {
    // In a real application, this would send data to a backend server
    // For now, we'll just update the local data and show a message
    console.log(`Saving ${type} data:`, data);
    
    // In production, you would do something like:
    // await fetch('/api/save-data', {
    //     method: 'POST',
    //     headers: { 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ type, data })
    // });
    
    // For demo purposes, we'll show instructions
    alert(`Data berhasil disimpan di memory!\n\nCatatan: Untuk menyimpan permanen, Anda perlu:\n1. Upload file ke folder uploads/\n2. Update file data/${type}.json secara manual\n\nAtau gunakan backend server untuk auto-save.`);
}

// Add activity log
function addActivity(title, description) {
    const activity = {
        title: title,
        description: description,
        time: new Date().toLocaleTimeString('id-ID')
    };
    
    activities.unshift(activity);
    if (activities.length > 5) {
        activities.pop();
    }
    
    renderActivities();
}

// Render activities
function renderActivities() {
    const container = document.getElementById('recentActivity');
    
    if (activities.length === 0) {
        container.innerHTML = '<p class="text-gray-500 dark:text-gray-400 text-sm">Belum ada aktivitas</p>';
        return;
    }
    
    container.innerHTML = activities.map(activity => `
        <div class="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div class="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
            <div>
                <p class="font-medium text-sm">${activity.title}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400">${activity.description}</p>
                <p class="text-xs text-gray-400 dark:text-gray-500 mt-1">${activity.time}</p>
            </div>
        </div>
    `).join('');
}
