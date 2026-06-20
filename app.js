// Mock Data
const MOCK_MATCHES = [
    { id: 1, date: '2026-06-20', home: 'KIA', away: 'LG', status: '경기전', homeRate: 60, awayRate: 40, standings: 'KIA 1위, LG 2위', h2h: 'KIA 5승 3패 우위', players: '선발: 양현종 vs 켈리\n주목: 김도영, 오스틴' },
    { id: 2, date: '2026-06-20', 구장: '대구', home: '삼성', away: '두산', status: '경기전', homeRate: 55, awayRate: 45, standings: '삼성 3위, 두산 4위', h2h: '상대 전적 4승 4패 동률', players: '선발: 원태인 vs 곽빈\n주목: 구자욱, 양의지' },
    { id: 3, date: '2026-06-20', home: 'NC', away: 'SSG', status: '경기전', homeRate: 40, awayRate: 60, standings: 'NC 6위, SSG 5위', h2h: 'SSG 6승 2패 우위', players: '선발: 하트 vs 김광현\n주목: 박건우, 최정' },
    { id: 4, date: '2026-06-20', home: 'KT', away: '롯데', status: '경기전', homeRate: 50, awayRate: 50, standings: 'KT 7위, 롯데 8위', h2h: 'KT 5승 4패 우위', players: '선발: 고영표 vs 반즈\n주목: 로하스, 레이예스' },
    { id: 5, date: '2026-06-20', home: '한화', away: '키움', status: '경기전', homeRate: 70, awayRate: 30, standings: '한화 9위, 키움 10위', h2h: '한화 7승 1패 우위', players: '선발: 류현진 vs 헤이수스\n주목: 노시환, 김혜성' },
    { id: 6, date: '2026-06-19', home: 'KIA', away: '삼성', status: '종료', homeScore: 5, awayScore: 3, winner: 'home', homeRate: 55, awayRate: 45 }
];

const MOCK_RANKINGS = {
    season: [
        { id: 'baseball_king', points: 1540, hitRate: 68.5, hits: 85 },
        { id: 'tiger_fan', points: 1420, hitRate: 65.2, hits: 80 },
        { id: 'twins_no1', points: 1380, hitRate: 64.0, hits: 78 },
        { id: 'lion_heart', points: 1250, hitRate: 60.1, hits: 72 },
        { id: 'dino_power', points: 1190, hitRate: 58.5, hits: 68 }
    ],
    month: [
        { id: 'baseball_king', points: 420, hitRate: 70.0, hits: 25 },
        { id: 'twins_no1', points: 380, hitRate: 65.0, hits: 22 },
        { id: 'tiger_fan', points: 350, hitRate: 60.0, hits: 20 },
        { id: 'lion_heart', points: 310, hitRate: 58.0, hits: 18 },
        { id: 'dino_power', points: 290, hitRate: 55.5, hits: 15 }
    ],
    week: [
        { id: 'twins_no1', points: 120, hitRate: 75.0, hits: 8 },
        { id: 'baseball_king', points: 110, hitRate: 70.0, hits: 7 },
        { id: 'tiger_fan', points: 90, hitRate: 60.0, hits: 6 },
        { id: 'dino_power', points: 70, hitRate: 55.0, hits: 5 },
        { id: 'lion_heart', points: 60, hitRate: 50.0, hits: 4 }
    ]
};

// State
let currentUser = null;
let userPredictions = {}; // { matchId: 'home' | 'away' }

// DOM Elements
const header = document.getElementById('main-header');
const viewAuth = document.getElementById('view-auth');
const viewDashboard = document.getElementById('view-dashboard');
const viewRanking = document.getElementById('view-ranking');
const viewMypreds = document.getElementById('view-mypreds');
const viewAdmin = document.getElementById('view-admin');

const tabLogin = document.getElementById('tab-login');
const tabSignup = document.getElementById('tab-signup');
const formLogin = document.getElementById('form-login');
const formSignup = document.getElementById('form-signup');

// Auth Handlers
tabLogin.addEventListener('click', () => {
    tabLogin.classList.add('active'); tabSignup.classList.remove('active');
    formLogin.classList.remove('hidden-form'); formLogin.classList.add('active-form');
    formSignup.classList.add('hidden-form'); formSignup.classList.remove('active-form');
});

tabSignup.addEventListener('click', () => {
    tabSignup.classList.add('active'); tabLogin.classList.remove('active');
    formSignup.classList.remove('hidden-form'); formSignup.classList.add('active-form');
    formLogin.classList.add('hidden-form'); formLogin.classList.remove('active-form');
});

document.getElementById('btn-check-id').addEventListener('click', () => {
    const id = document.getElementById('signup-id').value.trim();
    const msg = document.getElementById('id-msg');
    if (!id) { msg.textContent = "아이디를 입력해주세요."; msg.className = "msg error"; return; }
    
    const users = JSON.parse(localStorage.getItem('kbo_users') || '{}');
    if (users[id]) {
        msg.textContent = "이미 사용중인 아이디입니다."; msg.className = "msg error";
        document.getElementById('btn-signup-submit').disabled = true;
    } else {
        msg.textContent = "사용 가능한 아이디입니다."; msg.className = "msg success";
        document.getElementById('btn-signup-submit').disabled = false;
    }
});

formSignup.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('signup-id').value.trim();
    const pw = document.getElementById('signup-pw').value;
    const pwConfirm = document.getElementById('signup-pw-confirm').value;

    if (pw !== pwConfirm) { alert('비밀번호가 일치하지 않습니다.'); return; }

    const users = JSON.parse(localStorage.getItem('kbo_users') || '{}');
    users[id] = { password: pw, points: 100, hits: 0, total: 0 };
    localStorage.setItem('kbo_users', JSON.stringify(users));
    
    alert('회원가입이 완료되었습니다. 로그인해주세요.');
    tabLogin.click();
});

formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('login-id').value.trim();
    const pw = document.getElementById('login-pw').value;

    if (id === 'admin' && pw === 'admin') {
        currentUser = { id: 'admin', role: 'admin' };
        document.getElementById('nav-admin').classList.remove('hidden');
        showAdmin();
        return;
    }

    const users = JSON.parse(localStorage.getItem('kbo_users') || '{}');
    if (users[id] && users[id].password === pw) {
        currentUser = { id, ...users[id] };
        userPredictions = JSON.parse(localStorage.getItem(`kbo_preds_${id}`) || '{}');
        document.getElementById('nav-admin').classList.add('hidden');
        showDashboard();
    } else {
        alert('아이디 또는 비밀번호가 잘못되었습니다.');
    }
});

document.getElementById('nav-logout').addEventListener('click', () => {
    currentUser = null;
    userPredictions = {};
    document.getElementById('nav-admin').classList.add('hidden');
    showView(viewAuth);
    header.classList.add('hidden');
});

// Navigation
document.getElementById('nav-dashboard').addEventListener('click', (e) => {
    if(currentUser && currentUser.role === 'admin') {
        alert('관리자는 대시보드 대신 관리자 메뉴를 이용하세요.');
        return;
    }
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    showDashboard();
});
document.getElementById('nav-ranking').addEventListener('click', (e) => {
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    showRanking();
});
document.getElementById('nav-mypreds').addEventListener('click', (e) => {
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    showMyPreds();
});
document.getElementById('nav-admin').addEventListener('click', (e) => {
    document.querySelectorAll('nav button').forEach(b => b.classList.remove('active'));
    e.target.classList.add('active');
    showAdmin();
});

function showView(view) {
    [viewAuth, viewDashboard, viewRanking, viewMypreds, viewAdmin].forEach(v => v.classList.add('hidden'));
    view.classList.remove('hidden');
}

// Dashboard Logic
function showDashboard() {
    header.classList.remove('hidden');
    document.getElementById('user-display-name').textContent = currentUser.id;
    document.getElementById('user-points').textContent = currentUser.points;
    
    // 오늘 날짜 표시
    const todayStr = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' });
    document.getElementById('dashboard-date').textContent = `(${todayStr})`;
    
    showView(viewDashboard);
    renderMatches();
}

function renderMatches() {
    const container = document.getElementById('match-container');
    container.innerHTML = '';
    
    const localMatches = JSON.parse(localStorage.getItem('kbo_matches') || JSON.stringify(MOCK_MATCHES));
    
    localMatches.forEach(match => {
        const myPred = userPredictions[match.id];
        const card = document.createElement('div');
        card.className = 'match-card';
        card.innerHTML = `
            <div class="status-badge"><span class="badge">${match.status}</span></div>
            <div class="teams">
                <span>${match.home}</span>
                ${match.status === '종료' ? `<span class="match-score">${match.homeScore} : ${match.awayScore}</span>` : `<span class="vs">vs</span>`}
                <span>${match.away} <button class="info-btn" onclick="openMatchDetail(${match.id})" title="상세 정보">i</button></span>
            </div>
            <div class="odds">
                <span>선택률: ${match.homeRate}%</span>
                <span>선택률: ${match.awayRate}%</span>
            </div>
            ${match.status === '경기전' ? `
            <div class="predict-btns">
                <button class="predict-btn ${myPred === 'home' ? 'selected' : ''}" onclick="makePrediction(${match.id}, 'home')">${match.home} 승</button>
                <button class="predict-btn ${myPred === 'away' ? 'selected' : ''}" onclick="makePrediction(${match.id}, 'away')">${match.away} 승</button>
            </div>` : `<div style="text-align:center; color:var(--text-muted);">종료된 경기 (승리: ${match.winner === 'home' ? match.home : match.away})</div>`
            }
        `;
        container.appendChild(card);
    });
}

window.makePrediction = function(matchId, pick) {
    if(!currentUser) return;
    userPredictions[matchId] = pick;
    localStorage.setItem(`kbo_preds_${currentUser.id}`, JSON.stringify(userPredictions));
    renderMatches();
};

// Modal Logic
const modalMatchDetail = document.getElementById('modal-match-detail');
document.getElementById('btn-close-modal').addEventListener('click', () => {
    modalMatchDetail.classList.add('hidden');
});
modalMatchDetail.addEventListener('click', (e) => {
    if(e.target === modalMatchDetail) modalMatchDetail.classList.add('hidden');
});

window.openMatchDetail = function(matchId) {
    const match = MOCK_MATCHES.find(m => m.id === matchId);
    if(!match) return;
    
    document.getElementById('detail-teams').textContent = `${match.home} vs ${match.away}`;
    document.getElementById('detail-standings').textContent = match.standings || '정보 없음';
    document.getElementById('detail-h2h').textContent = match.h2h || '정보 없음';
    document.getElementById('detail-players').textContent = match.players || '정보 없음';
    
    modalMatchDetail.classList.remove('hidden');
};

// Ranking Logic
document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        showRanking(e.target.getAttribute('data-period'));
    });
});

function showRanking(period = 'season') {
    showView(viewRanking);
    const tbody = document.getElementById('ranking-body');
    tbody.innerHTML = '';
    
    let allRankings = [...MOCK_RANKINGS[period]];
    if(currentUser) {
        // 데모용: 내 포인트는 모든 기간에 동일하게 들어간다고 가정합니다.
        const hitRate = currentUser.total > 0 ? ((currentUser.hits / currentUser.total) * 100).toFixed(1) : '0.0';
        allRankings.push({
            id: currentUser.id + ' (나)',
            points: currentUser.points || 0,
            hitRate: hitRate,
            hits: currentUser.hits || 0
        });
    }
    
    allRankings.sort((a, b) => b.points - a.points);
    
    allRankings.forEach((r, i) => {
        const rankClass = i < 3 ? `rank-${i+1}` : '';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="${rankClass}">${i + 1}</td>
            <td>${r.id}</td>
            <td><strong>${r.points}</strong></td>
            <td>${r.hitRate}%</td>
            <td>${r.hits}</td>
        `;
        tbody.appendChild(tr);
    });
}

// My Predictions (Calendar) Logic
document.getElementById('calendar-date').addEventListener('change', (e) => {
    if (e.target.value) {
        renderMyPreds(e.target.value);
    }
});

document.getElementById('btn-show-all-preds').addEventListener('click', () => {
    document.getElementById('calendar-date').value = '';
    renderMyPreds('all');
});

function showMyPreds() {
    showView(viewMypreds);
    const dateInput = document.getElementById('calendar-date');
    dateInput.value = ''; // 기본값: 모든 예측 보기
    renderMyPreds('all');
}

function renderMyPreds(dateStr) {
    const container = document.getElementById('mypreds-match-container');
    container.innerHTML = '';
    
    const localMatches = JSON.parse(localStorage.getItem('kbo_matches') || JSON.stringify(MOCK_MATCHES));
    let filteredMatches = [];
    
    if (dateStr === 'all') {
        // 내가 예측한 적이 있는 경기만 필터링 (최신순 등 정렬 필요시 추가)
        filteredMatches = localMatches.filter(m => userPredictions[m.id]);
    } else {
        filteredMatches = localMatches.filter(m => m.date === dateStr);
    }
    
    if (filteredMatches.length === 0) {
        container.innerHTML = `<p style="text-align:center; color:var(--text-muted); width: 100%;">해당 기간에 예측한 경기(또는 열린 경기)가 없습니다.</p>`;
        return;
    }
    
    filteredMatches.forEach(match => {
        const myPred = userPredictions[match.id];
        let predText = "예측하지 않음";
        let resultClass = "";
        
        if (myPred) {
            predText = `내 예측: ${myPred === 'home' ? match.home : match.away}`;
            if (match.status === '종료') {
                if (match.winner === myPred) {
                    predText += ` (✅ 적중)`;
                    resultClass = "color: var(--primary); font-weight: bold;";
                } else {
                    predText += ` (❌ 실패)`;
                    resultClass = "color: var(--danger); font-weight: bold;";
                }
            }
        }
        
        const card = document.createElement('div');
        card.className = 'match-card';
        card.innerHTML = `
            <div style="font-size: 0.9rem; color: var(--text-muted); text-align: center; margin-bottom: 0.5rem; font-weight: bold;">
                📅 ${match.date}
            </div>
            <div class="status-badge"><span class="badge">${match.status}</span></div>
            <div class="teams">
                <span>${match.home}</span>
                ${match.status === '종료' ? `<span class="match-score">${match.homeScore} : ${match.awayScore}</span>` : `<span class="vs">vs</span>`}
                <span>${match.away}</span>
            </div>
            <div style="text-align:center; margin-top: 1rem; padding-top: 1rem; border-top: 1px dashed var(--border); ${resultClass}">
                ${predText}
            </div>
        `;
        container.appendChild(card);
    });
}

// Admin Logic
function showAdmin() {
    header.classList.remove('hidden');
    showView(viewAdmin);
    renderAdminMatches();
}

function renderAdminMatches() {
    const container = document.getElementById('admin-match-container');
    container.innerHTML = '';
    
    const localMatches = JSON.parse(localStorage.getItem('kbo_matches') || JSON.stringify(MOCK_MATCHES));
    
    localMatches.forEach(match => {
        const card = document.createElement('div');
        card.className = 'match-card';
        card.innerHTML = `
            <div class="status-badge"><span class="badge">${match.status}</span></div>
            <div class="teams"><span>${match.home}</span><span class="vs">vs</span><span>${match.away}</span></div>
            ${match.status === '종료' ? 
                `<div style="text-align:center; color:var(--primary); font-weight:bold;">결과: ${match.homeScore} : ${match.awayScore} (${match.winner === 'home' ? match.home : match.away} 승리)</div>` :
                `<div style="text-align:center; margin-top: 1rem;">
                    <input type="number" id="score-home-${match.id}" class="score-input" placeholder="홈">
                    <span>:</span>
                    <input type="number" id="score-away-${match.id}" class="score-input" placeholder="원정">
                    <div class="predict-btns mt-4" style="margin-top: 1rem;">
                        <button class="admin-btn win" onclick="setMatchScore(${match.id})">스코어 확정</button>
                    </div>
                </div>`
            }
        `;
        container.appendChild(card);
    });
}

window.setMatchScore = function(matchId) {
    const homeScoreInput = document.getElementById(`score-home-${matchId}`).value;
    const awayScoreInput = document.getElementById(`score-away-${matchId}`).value;
    
    if(homeScoreInput === '' || awayScoreInput === '') {
        alert('홈팀과 원정팀의 점수를 모두 입력해주세요.');
        return;
    }
    
    const hScore = parseInt(homeScoreInput);
    const aScore = parseInt(awayScoreInput);
    
    if(hScore === aScore) {
        alert('무승부는 현재 시스템에서 지원하지 않습니다. (임시 처리: 무승부는 포인트를 지급하지 않거나 다시 입력)');
        return;
    }
    
    if(!confirm(`홈 ${hScore} : 원정 ${aScore}\n결과를 확정하시겠습니까?`)) return;
    
    let matches = JSON.parse(localStorage.getItem('kbo_matches') || JSON.stringify(MOCK_MATCHES));
    let matchIndex = matches.findIndex(m => m.id === matchId);
    if(matchIndex === -1) return;
    
    const match = matches[matchIndex];
    match.status = '종료';
    match.homeScore = hScore;
    match.awayScore = aScore;
    match.winner = hScore > aScore ? 'home' : 'away';
    
    processPoints(match);
    
    localStorage.setItem('kbo_matches', JSON.stringify(matches));
    renderAdminMatches();
    alert('결과가 확정되고 포인트가 정산되었습니다.');
};

function processPoints(match) {
    const users = JSON.parse(localStorage.getItem('kbo_users') || '{}');
    
    // 배당률 (맞춘 사람에게 줄 가중치, 선택률이 낮을수록 높은 배점)
    // 예: 정배(선택률 70%)를 맞추면 10점 + (100-70)*0.2 = 16점
    // 예: 역배(선택률 30%)를 맞추면 10점 + (100-30)*0.2 = 24점
    const winRate = match.winner === 'home' ? match.homeRate : match.awayRate;
    const earnedPoints = Math.round(10 + (100 - winRate) * 0.2);

    for (const userId in users) {
        const user = users[userId];
        const preds = JSON.parse(localStorage.getItem(`kbo_preds_${userId}`) || '{}');
        
        if (preds[match.id]) {
            user.total = (user.total || 0) + 1;
            if (preds[match.id] === match.winner) {
                user.hits = (user.hits || 0) + 1;
                user.points = (user.points || 0) + earnedPoints;
            }
        }
    }
    
    localStorage.setItem('kbo_users', JSON.stringify(users));
}
