let isSignUp = false;
let currentUser = JSON.parse(localStorage.getItem('ls_logged_in'));

// --- UI Core ---
function toggleSidebar() {
    const sb = document.getElementById('sidebar');
    const trigger = document.getElementById('menu-trigger');
    sb.classList.toggle('active');
    trigger.style.display = sb.classList.contains('active') ? 'none' : 'block';
}

function showPopup(id) {
    document.getElementById(id).style.display = 'flex';
}

function hidePopup(id) {
    document.getElementById(id).style.display = 'none';
}

function notify(msg) {
    const container = document.getElementById('notif-container');
    const div = document.createElement('div');
    div.className = 'notif glass-card';
    div.innerText = msg;
    container.appendChild(div);
    setTimeout(() => div.remove(), 3000);
}

// --- Auth System ---
function toggleAuthMode() {
    isSignUp = !isSignUp;
    document.getElementById('auth-title').innerText = isSignUp ? "Sign Up" : "Sign In";
    document.getElementById('auth-name').style.display = isSignUp ? "block" : "none";
    document.getElementById('auth-switch').innerText = isSignUp ? "Sudah punya akun? Sign In" : "Belum punya akun? Sign Up";
}

function handleAuth() {
    const name = document.getElementById('auth-name').value;
    const user = document.getElementById('auth-user').value;
    const pass = document.getElementById('auth-pass').value;
    let users = JSON.parse(localStorage.getItem('ls_users') || '[]');

    if (isSignUp) {
        if(users.find(u => u.username === user)) return notify("Username sudah dipakai!");
        users.push({ name, username: user, password: pass, photo: '' });
        localStorage.setItem('ls_users', JSON.stringify(users));
        notify("Berhasil daftar! Silahkan Sign In.");
        toggleAuthMode();
    } else {
        const found = users.find(u => u.username === user && u.password === pass);
        if (found) {
            localStorage.setItem('ls_logged_in', JSON.stringify(found));
            location.reload();
        } else {
            notify("Username atau Password salah!");
        }
    }
}

// --- Profile & Features ---
function previewFile() {
    const preview = document.getElementById('prev-img');
    const file = document.getElementById('up-photo').files[0];
    const reader = new FileReader();
    reader.onloadend = () => {
        preview.src = reader.result;
        preview.style.display = 'block';
    }
    if (file) reader.readAsDataURL(file);
}

function updateProfile() {
    let users = JSON.parse(localStorage.getItem('ls_users'));
    const idx = users.findIndex(u => u.username === currentUser.username);
    
    users[idx].name = document.getElementById('up-name').value || users[idx].name;
    users[idx].password = document.getElementById('up-pass').value || users[idx].password;
    if(document.getElementById('prev-img').src.startsWith('data:')) {
        users[idx].photo = document.getElementById('prev-img').src;
    }

    localStorage.setItem('ls_users', JSON.stringify(users));
    localStorage.setItem('ls_logged_in', JSON.stringify(users[idx]));
    notify("Profil diperbarui!");
    setTimeout(() => location.reload(), 1000);
}

function copyShareLink() {
    const link = window.location.origin + window.location.pathname.replace('index.html', '') + 'send.html?user=' + currentUser.username;
    navigator.clipboard.writeText(link);
    notify("Link share berhasil disalin!");
}

function confirmLogout() {
    showPopup('confirm-popup');
    document.getElementById('confirm-msg').innerText = "Yakin ingin logout?";
    document.getElementById('delete-area').style.display = 'none';
    document.getElementById('confirm-yes').onclick = () => {
        localStorage.removeItem('ls_logged_in');
        location.reload();
    };
}

function confirmDelete() {
    showPopup('confirm-popup');
    const code = Math.floor(1000 + Math.random() * 9000);
    document.getElementById('random-code').innerText = code;
    document.getElementById('confirm-msg').innerText = "HAPUS AKUN PERMANEN?";
    document.getElementById('delete-area').style.display = 'block';
    
    document.getElementById('confirm-yes').onclick = () => {
        if(document.getElementById('confirm-code-input').value == code) {
            let users = JSON.parse(localStorage.getItem('ls_users'));
            users = users.filter(u => u.username !== currentUser.username);
            localStorage.setItem('ls_users', JSON.stringify(users));
            localStorage.removeItem('ls_logged_in');
            location.reload();
        } else {
            notify("Kode salah!");
        }
    };
}

// --- Initialize App ---
if (currentUser) {
    document.getElementById('auth-menu').style.display = 'block';
    document.getElementById('guest-menu').style.display = 'none';
    document.getElementById('profile-display').innerHTML = `
        <img src="${currentUser.photo || 'https://via.placeholder.com/80'}" style="width:80px; height:80px; border-radius:50%; border:var(--stroke);">
        <h3>Halo, ${currentUser.name}!</h3>
    `;
    
    // Load Inbox
    const allMsgs = JSON.parse(localStorage.getItem('ls_messages') || '[]');
    const myMsgs = allMsgs.filter(m => m.to === currentUser.username).reverse();
    const container = document.getElementById('inbox-container');
    
    if(myMsgs.length > 0) {
        container.innerHTML = myMsgs.map(m => `
            <div class="glass-card" style="padding:15px; margin-bottom:15px; border-left: 5px solid #ff75a0;">
                <p style="margin:0;">"${m.text}"</p>
                <small style="opacity:0.5; font-size:10px;">Diterima: ${m.date}</small>
            </div>
        `).join('');
    } else {
        container.innerHTML = "<p style='text-align:center;'>Belum ada pesan masuk.</p>";
    }
}
