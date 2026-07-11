// ============================================================
// MAIN.JS - Asosiy ilova logikasi
// ============================================================

// GLOBAL O'ZGARUVCHILAR
let currentUser = null;
let favorites = [];
let calcUsageCount = 0;
let currentSubject = null;
let currentTopic = null;
let completedMissions = [];
let currentCalcFormula = null;
let privateChats = JSON.parse(localStorage.getItem('privateChats') || '{}');
let currentPrivateChat = null;
let pinnedMessages = JSON.parse(localStorage.getItem('pinnedMessages') || '[]');
let chatReactions = JSON.parse(localStorage.getItem('chatReactions') || '{}');

const calcSubjects = ['physics', 'chemistry', 'algebra', 'geometry'];

// REAKSIYALAR
const REACTIONS = ['❤️', '👍', '😂', '😮', '😢', '😡'];

// ============================================================
// FOYDALANUVCHI TIZIMI
// ============================================================

function getAppUsers() {
    try {
        return JSON.parse(localStorage.getItem('app_users') || '[]');
    } catch {
        return [];
    }
}

function isOwner(user) {
    const users = getAppUsers();
    if (users.length === 0) return false;
    const firstUser = users[0];
    return user && user.email === firstUser.email && user.username === firstUser.username;
}

function getCurrentUser() {
    try {
        const saved = localStorage.getItem('app_current_user');
        if (!saved) return null;
        const user = JSON.parse(saved);
        const users = getAppUsers();
        const found = users.find(u => u.email === user.email && u.username === user.username);
        if (found) {
            return {
                ...found,
                userId: found.username + '_' + found.email.substring(0, 5)
            };
        }
        return null;
    } catch {
        return null;
    }
}

// ============================================================
// YORDAMCHI FUNKSIYALAR
// ============================================================
const setText = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
const setHTML = (id, value) => { const el = document.getElementById(id); if (el) el.innerHTML = value; };
const show = (id) => { const el = document.getElementById(id); if (el) el.style.display = 'block'; };
const hide = (id) => { const el = document.getElementById(id); if (el) el.style.display = 'none'; };

function getTitleHTML(title) {
    const titleNames = {
        'title-default': '👤 Default',
        'title-bronze': '🥉 Bronze',
        'title-silver': '⭐ Silver',
        'title-gold': '🥇 Gold',
        'title-diamond': '💎 Diamond',
        'title-legendary': '👑 Legendary',
        'title-owner': '👑 OWNER',
        'title-banned': '🚫 BANNED'
    };
    const name = titleNames[title] || '👤 Default';
    return `<span class="title-tag ${title}">${name}</span>`;
}

// ============================================================
// MISSIYALAR
// ============================================================
const missions = [
    { 
        id: 1, 
        title: "Birinchi qadam", 
        desc: "1 ta formulani sevimlilarga qo'shing", 
        reward: "title-bronze", 
        rewardName: "🥉 Bronze", 
        check: () => favorites.length >= 1 
    },
    { 
        id: 2, 
        title: "Kalkulyator ustasi", 
        desc: "Kalkulyatordan 5 marta foydalaning", 
        reward: "title-silver", 
        rewardName: "⭐ Silver", 
        check: () => calcUsageCount >= 5 
    },
    { 
        id: 3, 
        title: "Test yechuvchi", 
        desc: "10 ta testni to'g'ri yeching", 
        reward: "title-gold", 
        rewardName: "🥇 Gold", 
        check: () => {
            try {
                const results = typeof getTestResults === 'function' ? getTestResults() : { completed: 0 };
                return results.completed >= 10;
            } catch {
                return false;
            }
        }
    },
    { 
        id: 4, 
        title: "Fanlar olimpi", 
        desc: "Barcha fanlardan kamida 1 ta formula ko'ring", 
        reward: "title-diamond", 
        rewardName: "💎 Diamond", 
        check: () => {
            const viewed = new Set(JSON.parse(localStorage.getItem('viewedSubjects') || '[]'));
            return viewed.size >= 19;
        }
    },
    { 
        id: 5, 
        title: "Mutaxassis", 
        desc: "50 ta testni to'g'ri yeching", 
        reward: "title-legendary", 
        rewardName: "👑 Legendary", 
        check: () => {
            try {
                const results = typeof getTestResults === 'function' ? getTestResults() : { completed: 0 };
                return results.completed >= 50;
            } catch {
                return false;
            }
        }
    }
];

// ============================================================
// LOCALSTORAGE
// ============================================================
function saveState() {
    try {
        localStorage.setItem('favorites', JSON.stringify(favorites));
        localStorage.setItem('calcUsageCount', calcUsageCount);
        localStorage.setItem('completedMissions', JSON.stringify(completedMissions));
    } catch(e) { console.warn('LocalStorage xato:', e); }
}

function loadState() {
    try {
        const f = localStorage.getItem('favorites');
        const c = localStorage.getItem('calcUsageCount');
        const m = localStorage.getItem('completedMissions');

        if (f) favorites = JSON.parse(f);
        if (c) calcUsageCount = parseInt(c) || 0;
        if (m) completedMissions = JSON.parse(m);

        const p = localStorage.getItem('privateChats');
        if (p) privateChats = JSON.parse(p);

        const pin = localStorage.getItem('pinnedMessages');
        if (pin) pinnedMessages = JSON.parse(pin);

        const react = localStorage.getItem('chatReactions');
        if (react) chatReactions = JSON.parse(react);

        currentUser = getCurrentUser();
        if (currentUser && isOwner(currentUser)) {
            currentUser.title = 'title-owner';
        }

    } catch(e) { console.warn('LocalStorage xato:', e); }
}

function getUsersCount() {
    try {
        const users = getAppUsers();
        return users.length;
    } catch { return 0; }
}

// ============================================================
// AUTH
// ============================================================
function login() {
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!username || !password) { alert('Username va parolni kiriting!'); return; }

    try {
        const users = getAppUsers();
        const user = users.find(u => u.username === username && u.password === password);

        if (user) {
            currentUser = {
                ...user,
                userId: user.username + '_' + user.email.substring(0, 5)
            };

            if (isOwner(currentUser)) {
                currentUser.title = 'title-owner';
            }

            closeModal('loginModal');

            localStorage.setItem('app_current_user', JSON.stringify({
                email: user.email,
                username: user.username,
                name: user.name
            }));

            updateUI();
            updatePrivateChatsList();

            if (isOwner(currentUser)) {
                alert(`👑 Xush kelibsiz, OWNER!\n${user.username}`);
            } else {
                alert(`Xush kelibsiz, ${user.username}!`);
            }

        } else {
            alert('Username yoki parol noto\'g\'ri!');
        }
    } catch(e) { 
        console.error('Login xatosi:', e);
        alert('Xatolik!'); 
    }
}

function logout() {
    if (confirm('Chiqish?')) {
        currentUser = null;
        localStorage.removeItem('app_current_user');
        updateUI();
        document.getElementById('loginBtn').classList.remove('hide');
        document.getElementById('sidebarLogout').style.display = 'none';
        window.location.reload();
    }
}

function handleAvatarUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
        if (currentUser) {
            currentUser.avatar = e.target.result;
            let users = getAppUsers();
            const idx = users.findIndex(u => u.username === currentUser.username);
            if (idx !== -1) {
                users[idx].avatar = currentUser.avatar;
                localStorage.setItem('app_users', JSON.stringify(users));
            }
            saveState();
            updateUI();
        }
    };
    reader.readAsDataURL(file);
}

// ============================================================
// UPDATE UI
// ============================================================
function updateUI() {
    setText('sidebarUsername', currentUser?.username || 'Mehmon');
    setText('sidebarEmail', currentUser?.email || 'Tizimga kirmagansiz');
    
    const userIdEl = document.getElementById('sidebarUserId');
    if (userIdEl) {
        userIdEl.textContent = currentUser ? `🆔 ID: ${currentUser.userId}` : '';
    }

    const avatarEl = document.getElementById('sidebarAvatar');
    if (avatarEl) {
        if (currentUser?.avatar) {
            avatarEl.innerHTML = `<img src="${currentUser.avatar}" alt="avatar">`;
        } else {
            avatarEl.innerHTML = '👤';
        }
    }

    const logoutBtn = document.getElementById('sidebarLogout');
    const loginBtn = document.getElementById('loginBtn');

    if (currentUser) {
        if (logoutBtn) logoutBtn.style.display = 'flex';
        if (loginBtn) loginBtn.classList.add('hide');
    } else {
        if (logoutBtn) logoutBtn.style.display = 'none';
        if (loginBtn) loginBtn.classList.remove('hide');
    }

    setText('favCount', favorites?.length || 0);
    
    // Test sonini olish
    let testCount = 0;
    try {
        const results = typeof getTestResults === 'function' ? getTestResults() : { completed: 0 };
        testCount = results.completed || 0;
    } catch {
        testCount = 0;
    }
    setText('testCount', testCount);

    setText('profileUsername', currentUser?.username || '-');
    setText('profileEmail', currentUser?.email || '-');
    setText('profileRegDate', currentUser?.regDate || '-');
    setText('profileFavCount', favorites?.length || 0);
    setText('profileTestCount', testCount);
    setText('profileCalcCount', calcUsageCount || 0);
    
    const profileIdEl = document.getElementById('profileUserId');
    if (profileIdEl) {
        profileIdEl.textContent = currentUser?.userId || '-';
    }

    const titleDisplay = document.getElementById('profileTitleDisplay');
    if (titleDisplay && currentUser) {
        const title = isOwner(currentUser) ? 'title-owner' : (currentUser.title || 'title-default');
        titleDisplay.innerHTML = getTitleHTML(title);
    }

    if (typeof formulasData !== 'undefined') {
        const totalFormulas = Object.values(formulasData || {}).reduce((sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0), 0);
        setText('statsTotalFormulas', totalFormulas);
        setText('statsTotalSubjects', Object.keys(subjectInfo || {}).length);
    }
    setText('statsFavCount', favorites?.length || 0);
    setText('statsUsersCount', getUsersCount());
    setText('statsTestsCount', testCount);

    updatePrivateChatsList();
    saveState();
}

function updateFormulaCounts() {
    if (typeof formulasData === 'undefined') return;
    Object.keys(subjectInfo).forEach(key => {
        const count = formulasData[key] ? formulasData[key].length : 0;
        const badge = document.getElementById(`badge-${key}`);
        const countEl = document.getElementById(`count-${key}`);
        if (badge) badge.textContent = `${count} formula`;
        if (countEl) countEl.textContent = count;
    });
}

// ============================================================
// MODALLAR
// ============================================================
function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
        modal.classList.remove('hidden');
        if (id === 'favoritesModal') renderFavorites();
        if (id === 'missionsModal') renderMissions();
        if (id === 'testsModal' && typeof renderTests === 'function') renderTests();
        if (id === 'profileModal' && currentUser) {
            setText('profileUsername', currentUser.username);
            setText('profileEmail', currentUser.email);
            setText('profileRegDate', currentUser.regDate || '-');
            const titleDisplay = document.getElementById('profileTitleDisplay');
            if (titleDisplay) {
                const title = isOwner(currentUser) ? 'title-owner' : (currentUser.title || 'title-default');
                titleDisplay.innerHTML = getTitleHTML(title);
            }
            const profileIdEl = document.getElementById('profileUserId');
            if (profileIdEl) {
                profileIdEl.textContent = currentUser.userId || '-';
            }
        }
    }
}

function closeModal(id) {
    const modal = document.getElementById(id);
    if (modal) modal.classList.add('hidden');
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar && overlay) {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('active');
    }
}

// ============================================================
// NAVIGATSIYA
// ============================================================
function showMain() {
    hide('formulasView');
    hide('formulaCalculatorView');
    hide('testsView');
    show('menuGrid');
    window.scrollTo(0, 0);
}

function showSubject(subjectKey) {
    currentSubject = subjectKey;
    currentTopic = null;

    const viewed = new Set(JSON.parse(localStorage.getItem('viewedSubjects') || '[]'));
    viewed.add(subjectKey);
    localStorage.setItem('viewedSubjects', JSON.stringify([...viewed]));

    hide('menuGrid');
    hide('formulaCalculatorView');
    hide('testsView');
    show('formulasView');

    const subjectFilter = document.getElementById('subjectFilter');
    if (subjectFilter) {
        subjectFilter.innerHTML = '<option value="">Barcha fanlar</option>';
        Object.keys(subjectInfo).forEach(key => {
            const opt = document.createElement('option');
            opt.value = key;
            opt.textContent = `${subjectInfo[key].icon} ${subjectInfo[key].name}`;
            if (key === subjectKey) opt.selected = true;
            subjectFilter.appendChild(opt);
        });
    }

    updateTopicFilter();
    renderFormulas();
    window.scrollTo(0, 0);
}

// ============================================================
// FORMULA KALKULYATOR
// ============================================================
function showFormulaCalculator() {
    hide('menuGrid');
    hide('formulasView');
    hide('testsView');
    show('formulaCalculatorView');

    const select = document.getElementById('calcSubject');
    if (select) {
        select.innerHTML = '<option value="">Fan tanlang...</option>';
        calcSubjects.forEach(key => {
            if (subjectInfo[key]) {
                const opt = document.createElement('option');
                opt.value = key;
                opt.textContent = `${subjectInfo[key].icon} ${subjectInfo[key].name}`;
                select.appendChild(opt);
            }
        });
    }

    window.scrollTo(0, 0);
}

function updateCalcFormulas() {
    const subject = document.getElementById('calcSubject').value;
    const formulaSelect = document.getElementById('calcFormula');

    if (!subject || !formulasData[subject]) {
        if (formulaSelect) formulaSelect.innerHTML = '<option value="">Formula tanlang...</option>';
        return;
    }

    if (formulaSelect) {
        formulaSelect.innerHTML = '<option value="">Formula tanlang...</option>';
        formulasData[subject].forEach((f, idx) => {
            const opt = document.createElement('option');
            opt.value = idx;
            opt.textContent = f.name;
            formulaSelect.appendChild(opt);
        });
    }

    document.getElementById('formulaInfo').style.display = 'none';
    document.getElementById('calcInputs').innerHTML = '';
    document.getElementById('calcResult').style.display = 'none';
}

function loadFormulaCalc() {
    const subject = document.getElementById('calcSubject').value;
    const idx = document.getElementById('calcFormula').value;

    if (!subject || idx === '') return;

    currentCalcFormula = formulasData[subject][parseInt(idx)];

    document.getElementById('calcFormulaName').textContent = currentCalcFormula.name;
    document.getElementById('calcFormulaText').textContent = currentCalcFormula.formula;
    document.getElementById('calcFormulaVars').textContent = currentCalcFormula.vars || '';
    document.getElementById('formulaInfo').style.display = 'block';

    const varsMatch = currentCalcFormula.formula.match(/[A-Z][a-z]?|_[a-z]+|[α-ω]/g) || [];
    const uniqueVars = [...new Set(varsMatch)].filter(v =>
        !['sin','cos','tan','log','sqrt','const','return','if'].includes(v) && v.length <= 3
    );

    const inputsDiv = document.getElementById('calcInputs');
    inputsDiv.innerHTML = '<div style="margin-bottom:12px;color:#888;font-size:14px;">O\'zgaruvchilarni kiriting:</div>';

    uniqueVars.forEach(v => {
        const div = document.createElement('div');
        div.style.marginBottom = '12px';
        div.innerHTML = `
            <label style="display:block;margin-bottom:4px;color:#aaa;font-size:13px;">${v}:</label>
            <input type="number" step="any" id="calc_var_${v}" placeholder="${v} qiymati"
                   style="width:100%;padding:8px;background:#0a0a0a;border:1px solid #333;border-radius:6px;color:#f0f0f0;">
        `;
        inputsDiv.appendChild(div);
    });
}

function calculateFormulaValue() {
    if (!currentCalcFormula || !currentCalcFormula.calc) {
        alert('Bu formula uchun kalkulyator mavjud emas');
        return;
    }

    const varsMatch = currentCalcFormula.formula.match(/[A-Z][a-z]?|_[a-z]+|[α-ω]/g) || [];
    const uniqueVars = [...new Set(varsMatch)].filter(v =>
        !['sin','cos','tan','log','sqrt','const','return','if'].includes(v) && v.length <= 3
    );

    const values = {};
    uniqueVars.forEach(v => {
        const input = document.getElementById(`calc_var_${v}`);
        if (input && input.value !== '') {
            values[v] = parseFloat(input.value);
        }
    });

    try {
        const result = currentCalcFormula.calc(values);
        const resultDiv = document.getElementById('calcResult');
        resultDiv.style.display = 'block';

        if (result && result.ok) {
            resultDiv.innerHTML = `<div style="color:#2ecc71;font-size:24px;font-weight:600;">✅ Natija:</div><div style="font-size:28px;font-family:'Courier New',monospace;margin-top:8px;color:#4a6cf7;">${result.r}</div>`;
            calcUsageCount++;
            updateUI();
        } else {
            resultDiv.innerHTML = `<div style="color:#e74c3c;">⚠️ ${result?.msg || 'Barcha o\'zgaruvchilarni kiriting'}</div>`;
        }
    } catch(e) {
        const resultDiv = document.getElementById('calcResult');
        resultDiv.style.display = 'block';
        resultDiv.innerHTML = `<div style="color:#e74c3c;">❌ Xatolik: ${e.message}</div>`;
    }
}

// ============================================================
// FILTER & FORMULALAR
// ============================================================
function updateTopicFilter() {
    const topicFilter = document.getElementById('topicFilter');
    const topicTabs = document.getElementById('topicTabs');
    if (!topicFilter || !topicTabs) return;

    topicFilter.innerHTML = '<option value="">Barcha mavzular</option>';
    topicTabs.innerHTML = '';

    if (currentSubject && subjectTopics[currentSubject]) {
        const topics = subjectTopics[currentSubject];
        Object.keys(topics).forEach(key => {
            const count = formulasData[currentSubject]?.filter(f => f.topic === key).length || 0;
            const opt = document.createElement('option');
            opt.value = key;
            opt.textContent = topics[key];
            topicFilter.appendChild(opt);

            const tab = document.createElement('div');
            tab.className = 'topic-tab' + (currentTopic === key ? ' active' : '');
            tab.innerHTML = `${topics[key]} <span class="count">${count}</span>`;
            tab.onclick = () => {
                currentTopic = key;
                document.getElementById('topicFilter').value = key;
                updateTopicFilter();
                renderFormulas();
            };
            topicTabs.appendChild(tab);
        });
    }
}

function filterFormulas() {
    const sf = document.getElementById('subjectFilter');
    const tf = document.getElementById('topicFilter');
    if (sf) currentSubject = sf.value || null;
    if (tf) currentTopic = tf.value || null;
    updateTopicFilter();
    renderFormulas();
}

function renderFormulas() {
    const list = document.getElementById('formulasList');
    if (!list) return;

    let formulas = [];
    if (currentSubject && formulasData[currentSubject]) {
        formulas = formulasData[currentSubject];
        if (currentTopic) formulas = formulas.filter(f => f.topic === currentTopic);
    } else {
        Object.keys(formulasData).forEach(key => {
            formulas = formulas.concat(formulasData[key].map(f => ({...f, subjectKey: key})));
        });
    }

    const search = document.getElementById('searchInput')?.value.toLowerCase() || '';
    if (search) {
        formulas = formulas.filter(f =>
            f.name.toLowerCase().includes(search) ||
            f.formula.toLowerCase().includes(search) ||
            (f.vars && f.vars.toLowerCase().includes(search))
        );
    }

    if (formulas.length === 0) {
        list.innerHTML = '<div class="no-results">📭 Formulalar topilmadi</div>';
        return;
    }

    list.innerHTML = formulas.map((f, idx) => {
        const isFav = favorites.some(fav => fav.name === f.name && fav.formula === f.formula);
        const subjectName = f.subjectKey ? subjectInfo[f.subjectKey]?.name : (currentSubject ? subjectInfo[currentSubject]?.name : '');

        return `
            <div class="law-card">
                <button class="favorite-btn ${isFav ? 'active' : ''}" onclick="toggleFavorite('${f.name.replace(/'/g, "\\'")}', '${f.formula.replace(/'/g, "\\'")}')" title="Sevimlilarga qo'shish">
                    ${isFav ? '❤️' : '🤍'}
                </button>
                <div class="law-name">${f.name}</div>
                ${subjectName ? `<div style="font-size:12px;color:#888;margin-bottom:4px;">📚 ${subjectName} › ${subjectTopics[currentSubject || '']?.[f.topic] || f.topic}</div>` : ''}
                <div class="law-formula">${f.formula}</div>
                ${f.vars ? `<div class="law-vars">${f.vars}</div>` : ''}
                ${f.example ? `<div class="law-example">${f.example}</div>` : ''}
            </div>
        `;
    }).join('');
}

function toggleFavorite(name, formula) {
    const exists = favorites.findIndex(f => f.name === name && f.formula === formula);
    if (exists !== -1) {
        favorites.splice(exists, 1);
    } else {
        favorites.push({name, formula});
    }
    updateUI();
    renderFormulas();
}

function renderFavorites() {
    const list = document.getElementById('favoritesList');
    if (!list) return;
    if (favorites.length === 0) {
        list.innerHTML = '<p style="color:#888;text-align:center;padding:20px;">Sevimli formulalar yo\'q</p>';
        return;
    }
    list.innerHTML = favorites.map((f, idx) => `
        <div class="law-card">
            <button class="favorite-btn active" onclick="removeFavorite(${idx})" title="Olib tashlash">❤️</button>
            <div class="law-name">${f.name}</div>
            <div class="law-formula">${f.formula}</div>
        </div>
    `).join('');
}

function removeFavorite(idx) {
    favorites.splice(idx, 1);
    updateUI();
    renderFavorites();
    renderFormulas();
}

// ============================================================
// MISSIYALAR
// ============================================================
function renderMissions() {
    const list = document.getElementById('missionsList');
    if (!list) return;

    list.innerHTML = missions.map(m => {
        const completed = completedMissions.includes(m.id);
        const available = m.check();
        const canClaim = available && !completed;

        return `
            <div class="mission-card ${completed ? 'completed' : ''} ${!available && !completed ? 'locked' : ''}" onclick="${canClaim ? `claimMission(${m.id})` : ''}">
                <div class="mission-title">${completed ? '✅' : available ? '🔓' : '🔒'} ${m.title}</div>
                <div class="mission-desc">${m.desc}</div>
                <div class="mission-reward">
                    Mukofot: <span class="title-tag ${m.reward}">${m.rewardName}</span>
                </div>
            </div>
        `;
    }).join('');
}

function claimMission(missionId) {
    const mission = missions.find(m => m.id === missionId);
    if (!mission || !mission.check() || completedMissions.includes(missionId)) return;

    completedMissions.push(missionId);
    if (currentUser) {
        if (isOwner(currentUser)) {
            currentUser.title = 'title-owner';
        } else {
            currentUser.title = mission.reward;
        }

        let users = getAppUsers();
        const idx = users.findIndex(u => u.username === currentUser.username);
        if (idx !== -1) {
            users[idx].title = currentUser.title;
            localStorage.setItem('app_users', JSON.stringify(users));
        }

        saveState();
        updateUI();
        alert(`🎉 Tabriklaymiz! "${mission.rewardName}" title ochdingiz!`);
        renderMissions();
    }
}

// ============================================================
// CHAT (QISQARTIRILGAN VERSIYA)
// ============================================================
function openChat() {
    const modal = document.getElementById('chatModal');
    if (modal) {
        modal.style.display = 'flex';
        loadChatMessages();
    }
}

function closeChat() {
    const modal = document.getElementById('chatModal');
    if (modal) modal.style.display = 'none';
}

function sendChat() {
    const input = document.getElementById('chatInput');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    if (!currentUser) {
        alert('Avval tizimga kiring!');
        return;
    }

    const messages = JSON.parse(localStorage.getItem('chatMessages') || '[]');
    messages.push({
        id: 'msg_' + Date.now(),
        userId: currentUser.userId,
        user: currentUser.username,
        title: isOwner(currentUser) ? 'title-owner' : (currentUser.title || 'title-default'),
        avatar: currentUser.avatar || null,
        text: text,
        time: new Date().toLocaleTimeString('uz-UZ', {hour: '2-digit', minute: '2-digit'}),
        timestamp: Date.now()
    });

    localStorage.setItem('chatMessages', JSON.stringify(messages.slice(-200)));
    input.value = '';
    loadChatMessages();
}

function loadChatMessages() {
    const messages = JSON.parse(localStorage.getItem('chatMessages') || '[]');
    const container = document.getElementById('chatMessages');
    if (!container) return;

    const isOwnerUser = currentUser && isOwner(currentUser);

    let html = messages.map((msg, idx) => {
        const isOwn = currentUser && msg.userId === currentUser.userId;
        let titleToUse = msg.title || 'title-default';
        if (isOwnerUser && msg.userId === currentUser.userId) {
            titleToUse = 'title-owner';
        }

        let avatarHTML = msg.avatar 
            ? `<img class="msg-avatar" src="${msg.avatar}" alt="${msg.user}">` 
            : `<div class="msg-avatar-placeholder">👤</div>`;

        let actionsHTML = '';
        if (isOwnerUser) {
            actionsHTML = `
                <div class="msg-actions">
                    <button class="delete-btn" onclick="deleteMessage(${idx})" title="O'chirish">🗑️</button>
                </div>
            `;
        }

        return `
            <div class="msg ${isOwn ? 'own' : 'other'}" id="msg-${msg.id}">
                ${!isOwn ? avatarHTML : ''}
                <div class="msg-content">
                    <div class="msg-user">
                        ${msg.user}
                        <span class="msg-user-id">#${msg.userId}</span>
                        ${getTitleHTML(titleToUse)}
                    </div>
                    <div class="msg-text">${msg.text}</div>
                    <div class="msg-time">${msg.time}</div>
                    ${actionsHTML}
                </div>
                ${isOwn ? avatarHTML : ''}
            </div>
        `;
    }).join('');

    container.innerHTML = html;
    container.scrollTop = container.scrollHeight;
}

function deleteMessage(idx) {
    if (!currentUser || !isOwner(currentUser)) {
        alert('Faqat owner o\'chira oladi!');
        return;
    }

    if (!confirm('Xabarni o\'chirasizmi?')) return;

    const messages = JSON.parse(localStorage.getItem('chatMessages') || '[]');
    messages.splice(idx, 1);
    localStorage.setItem('chatMessages', JSON.stringify(messages));
    loadChatMessages();
    alert('✅ Xabar o\'chirildi!');
}

// ============================================================
// SHAXSIY CHATLAR
// ============================================================
function updatePrivateChatsList() {
    // Qisqartirilgan versiya
}

// ============================================================
// BOSHQA FUNKSIYALAR
// ============================================================
function showRandomFormula() {
    if (typeof formulasData === 'undefined') return;
    const allFormulas = [];
    Object.keys(formulasData).forEach(key => {
        formulasData[key].forEach(f => allFormulas.push({...f, subjectKey: key}));
    });
    if (allFormulas.length === 0) return;
    const random = allFormulas[Math.floor(Math.random() * allFormulas.length)];
    alert(`🎲 ${random.name}\n${random.formula}`);
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ Fanlar olami yuklandi!');
    loadState();
    updateUI();
    updateFormulaCounts();
    updatePrivateChatsList();
    
    // Testlarni yuklash - muhim!
    if (typeof renderTests === 'function') {
        console.log('🔄 Testlar yuklanmoqda...');
        renderTests();
    } else {
        console.warn('⚠️ renderTests funksiyasi topilmadi!');
    }

    if (currentUser && isOwner(currentUser)) {
        currentUser.title = 'title-owner';
        saveState();
        updateUI();
    }

    if (currentUser) {
        document.getElementById('loginBtn').classList.add('hide');
        document.getElementById('sidebarLogout').style.display = 'flex';
    }
});

// ============================================================
// KLAVIATURA QISQA YO'LLARI
// ============================================================
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal:not(.hidden)').forEach(m => {
            if (m.id) closeModal(m.id);
        });
        document.querySelectorAll('.chat-modal[style*="display: flex"]').forEach(m => {
            if (m.id === 'chatModal') closeChat();
        });
    }
});

console.log('✅ Main.js yuklandi!');