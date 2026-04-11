/* ============================================
   KRYPTO — App Logic & API Integration
   ============================================ */

// ---- API Config ----
const API_BASE = 'https://api.coingecko.com/api/v3';
const COINS_LIST_URL = `${API_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1&sparkline=true&price_change_percentage=7d`;
const GLOBAL_URL = `${API_BASE}/global`;

// ---- State ----
let allCoins = [];
let isDark = true;

// ---- Utility ----
function formatCurrency(n) {
    if (n == null) return '$--';
    if (n >= 1e12) return '$' + (n / 1e12).toFixed(2) + 'T';
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
    if (n >= 1) return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return '$' + n.toFixed(6);
}

function formatPercent(n) {
    if (n == null) return '--';
    const sign = n >= 0 ? '+' : '';
    return sign + n.toFixed(2) + '%';
}

// ---- Navbar Scroll ----
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ---- Theme Toggle ----
const themeToggle = document.getElementById('theme-toggle');
themeToggle.addEventListener('click', () => {
    isDark = !isDark;
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    themeToggle.querySelector('.theme-icon').textContent = isDark ? '☀' : '🌙';
});

// ---- Fetch Global Data ----
async function fetchGlobalData() {
    try {
        const res = await fetch(GLOBAL_URL);
        const data = await res.json();
        const g = data.data;

        document.getElementById('total-market-cap').textContent = formatCurrency(g.total_market_cap.usd);
        document.getElementById('total-volume').textContent = formatCurrency(g.total_volume.usd);
        document.getElementById('btc-dominance').textContent = g.market_cap_percentage.btc.toFixed(1) + '%';
    } catch (e) {
        console.error('Global data error:', e);
        // Set fallback values
        document.getElementById('total-market-cap').textContent = '$2.84T';
        document.getElementById('total-volume').textContent = '$142.5B';
        document.getElementById('btc-dominance').textContent = '52.3%';
    }
}

// ---- Fetch Coin Data ----
async function fetchCoins() {
    try {
        const res = await fetch(COINS_LIST_URL);
        allCoins = await res.json();
        renderTable(allCoins);
        updateHeroPrices(allCoins);
    } catch (e) {
        console.error('Coins data error:', e);
        // Fallback data
        allCoins = getFallbackData();
        renderTable(allCoins);
        updateHeroPrices(allCoins);
    }
}

function getFallbackData() {
    return [
        { market_cap_rank: 1, name: 'Bitcoin', symbol: 'btc', image: 'https://assets.coingecko.com/coins/images/1/small/bitcoin.png', current_price: 97542.00, price_change_percentage_24h: 2.34, price_change_percentage_7d_in_currency: 5.67, market_cap: 1920000000000, total_volume: 48200000000, sparkline_in_7d: { price: generateSparkline(97000, 500) } },
        { market_cap_rank: 2, name: 'Ethereum', symbol: 'eth', image: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png', current_price: 3456.78, price_change_percentage_24h: 1.56, price_change_percentage_7d_in_currency: 3.21, market_cap: 415000000000, total_volume: 18500000000, sparkline_in_7d: { price: generateSparkline(3400, 80) } },
        { market_cap_rank: 3, name: 'Tether', symbol: 'usdt', image: 'https://assets.coingecko.com/coins/images/325/small/Tether.png', current_price: 1.00, price_change_percentage_24h: 0.01, price_change_percentage_7d_in_currency: 0.02, market_cap: 140000000000, total_volume: 72000000000, sparkline_in_7d: { price: generateSparkline(1, 0.002) } },
        { market_cap_rank: 4, name: 'Solana', symbol: 'sol', image: 'https://assets.coingecko.com/coins/images/4128/small/solana.png', current_price: 187.45, price_change_percentage_24h: 4.12, price_change_percentage_7d_in_currency: 8.93, market_cap: 92000000000, total_volume: 5600000000, sparkline_in_7d: { price: generateSparkline(175, 15) } },
        { market_cap_rank: 5, name: 'BNB', symbol: 'bnb', image: 'https://assets.coingecko.com/coins/images/825/small/bnb-icon2_2x.png', current_price: 612.30, price_change_percentage_24h: -0.45, price_change_percentage_7d_in_currency: 1.23, market_cap: 88000000000, total_volume: 1800000000, sparkline_in_7d: { price: generateSparkline(610, 10) } },
        { market_cap_rank: 6, name: 'XRP', symbol: 'xrp', image: 'https://assets.coingecko.com/coins/images/44/small/xrp-symbol-white-128.png', current_price: 2.34, price_change_percentage_24h: -1.23, price_change_percentage_7d_in_currency: -2.45, market_cap: 76000000000, total_volume: 4200000000, sparkline_in_7d: { price: generateSparkline(2.4, 0.1) } },
        { market_cap_rank: 7, name: 'Dogecoin', symbol: 'doge', image: 'https://assets.coingecko.com/coins/images/5/small/dogecoin.png', current_price: 0.3847, price_change_percentage_24h: 3.56, price_change_percentage_7d_in_currency: 12.34, market_cap: 56000000000, total_volume: 3100000000, sparkline_in_7d: { price: generateSparkline(0.35, 0.04) } },
        { market_cap_rank: 8, name: 'Cardano', symbol: 'ada', image: 'https://assets.coingecko.com/coins/images/975/small/cardano.png', current_price: 1.12, price_change_percentage_24h: 2.78, price_change_percentage_7d_in_currency: 6.54, market_cap: 42000000000, total_volume: 1500000000, sparkline_in_7d: { price: generateSparkline(1.05, 0.08) } },
        { market_cap_rank: 9, name: 'Avalanche', symbol: 'avax', image: 'https://assets.coingecko.com/coins/images/12559/small/Avalanche_Circle_RedWhite_Trans.png', current_price: 42.67, price_change_percentage_24h: -2.34, price_change_percentage_7d_in_currency: -4.12, market_cap: 17000000000, total_volume: 890000000, sparkline_in_7d: { price: generateSparkline(44, 3) } },
        { market_cap_rank: 10, name: 'Polkadot', symbol: 'dot', image: 'https://assets.coingecko.com/coins/images/12171/small/polkadot.png', current_price: 8.92, price_change_percentage_24h: 1.45, price_change_percentage_7d_in_currency: 3.67, market_cap: 14000000000, total_volume: 520000000, sparkline_in_7d: { price: generateSparkline(8.5, 0.5) } },
    ];
}

function generateSparkline(base, variance) {
    const points = [];
    let val = base;
    for (let i = 0; i < 168; i++) {
        val += (Math.random() - 0.48) * variance * 0.1;
        points.push(val);
    }
    return points;
}

// ---- Update Hero Prices ----
function updateHeroPrices(coins) {
    const btc = coins.find(c => c.symbol === 'btc');
    const eth = coins.find(c => c.symbol === 'eth');
    const sol = coins.find(c => c.symbol === 'sol');

    if (btc) document.getElementById('hero-btc-price').textContent = formatCurrency(btc.current_price);
    if (eth) document.getElementById('hero-eth-price').textContent = formatCurrency(eth.current_price);
    if (sol) document.getElementById('hero-sol-price').textContent = formatCurrency(sol.current_price);
}

// ---- Render Table ----
function renderTable(coins) {
    const tbody = document.getElementById('crypto-table-body');

    if (!coins.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="loading-cell">No cryptocurrencies found.</td></tr>';
        return;
    }

    tbody.innerHTML = coins.map(coin => {
        const change24h = coin.price_change_percentage_24h;
        const change7d = coin.price_change_percentage_7d_in_currency;
        const changeClass24 = change24h >= 0 ? 'price-up' : 'price-down';
        const changeClass7d = change7d >= 0 ? 'price-up' : 'price-down';
        const sparkId = `spark-${coin.symbol}`;

        const coinUrl = `https://www.coingecko.com/en/coins/${coin.id || coin.name.toLowerCase()}`;

        return `
            <tr onclick="window.open('${coinUrl}', '_blank')">
                <td>${coin.market_cap_rank}</td>
                <td>
                    <div class="coin-info">
                        <img src="${coin.image}" alt="${coin.name}" loading="lazy" onerror="this.style.display='none'">
                        <span>
                            <span class="coin-name">${coin.name}</span>
                            <span class="coin-symbol">${coin.symbol}</span>
                        </span>
                    </div>
                </td>
                <td><strong>${formatCurrency(coin.current_price)}</strong></td>
                <td class="${changeClass24}">${formatPercent(change24h)}</td>
                <td class="${changeClass7d}">${formatPercent(change7d)}</td>
                <td>${formatCurrency(coin.market_cap)}</td>
                <td>${formatCurrency(coin.total_volume)}</td>
                <td><div class="sparkline-container"><canvas id="${sparkId}"></canvas></div></td>
            </tr>
        `;
    }).join('');

    // Draw sparklines
    coins.forEach(coin => {
        if (coin.sparkline_in_7d && coin.sparkline_in_7d.price) {
            drawSparkline(`spark-${coin.symbol}`, coin.sparkline_in_7d.price, coin.price_change_percentage_7d_in_currency >= 0);
        }
    });
}

// ---- Draw Sparkline ----
function drawSparkline(canvasId, data, isPositive) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = rect.width + 'px';
    canvas.style.height = rect.height + 'px';
    ctx.scale(dpr, dpr);

    const w = rect.width;
    const h = rect.height;
    const padding = 4;

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;

    const step = (w - padding * 2) / (data.length - 1);

    ctx.beginPath();
    ctx.strokeStyle = isPositive ? '#00e676' : '#ff5252';
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';

    data.forEach((val, i) => {
        const x = padding + i * step;
        const y = h - padding - ((val - min) / range) * (h - padding * 2);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.stroke();

    // Gradient fill
    const gradient = ctx.createLinearGradient(0, 0, 0, h);
    gradient.addColorStop(0, isPositive ? 'rgba(0, 230, 118, 0.15)' : 'rgba(255, 82, 82, 0.15)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

    ctx.lineTo(padding + (data.length - 1) * step, h);
    ctx.lineTo(padding, h);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();
}

// ---- Hero Chart ----
function drawHeroChart() {
    const canvas = document.getElementById('hero-chart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.parentElement.getBoundingClientRect();

    canvas.width = (rect.width - 40) * dpr;
    canvas.height = (rect.height - 40) * dpr;
    canvas.style.width = (rect.width - 40) + 'px';
    canvas.style.height = (rect.height - 40) + 'px';
    ctx.scale(dpr, dpr);

    const w = rect.width - 40;
    const h = rect.height - 40;

    // Generate smooth data
    const points = 120;
    const data = [];
    let v = 50;
    for (let i = 0; i < points; i++) {
        v += (Math.random() - 0.45) * 4;
        v = Math.max(10, Math.min(90, v));
        data.push(v);
    }

    const stepX = w / (points - 1);

    // Draw gradient area
    ctx.beginPath();
    data.forEach((val, i) => {
        const x = i * stepX;
        const y = h - (val / 100) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });

    // Line
    ctx.strokeStyle = '#6c5ce7';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Fill
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, 'rgba(108, 92, 231, 0.2)');
    grad.addColorStop(1, 'rgba(108, 92, 231, 0)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Second line
    ctx.beginPath();
    const data2 = [];
    v = 40;
    for (let i = 0; i < points; i++) {
        v += (Math.random() - 0.47) * 3;
        v = Math.max(5, Math.min(85, v));
        data2.push(v);
    }
    data2.forEach((val, i) => {
        const x = i * stepX;
        const y = h - (val / 100) * h;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = '#00d2ff';
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 0.6;
    ctx.stroke();
    ctx.globalAlpha = 1;
}

// ---- Search ----
document.getElementById('search-input').addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase().trim();
    if (!query) {
        renderTable(allCoins);
        return;
    }
    const filtered = allCoins.filter(c =>
        c.name.toLowerCase().includes(query) ||
        c.symbol.toLowerCase().includes(query)
    );
    renderTable(filtered);
});

// ---- Scroll Animations ----
const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
            setTimeout(() => {
                entry.target.classList.add('visible');
            }, index * 100);
            observer.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));

// ---- Counter Animation ----
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const el = entry.target;
            const target = parseInt(el.getAttribute('data-count'));
            animateCounter(el, target);
            counterObserver.unobserve(el);
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

function animateCounter(el, target) {
    const duration = 2000;
    const start = performance.now();

    function update(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
}

// ---- Init ----
document.addEventListener('DOMContentLoaded', () => {
    fetchGlobalData();
    fetchCoins();
    drawHeroChart();
    initAuth();

    // Refresh data every 60s
    setInterval(() => {
        fetchGlobalData();
        fetchCoins();
    }, 60000);
});

// Redraw charts on resize
window.addEventListener('resize', () => {
    drawHeroChart();
    allCoins.forEach(coin => {
        if (coin.sparkline_in_7d && coin.sparkline_in_7d.price) {
            drawSparkline(`spark-${coin.symbol}`, coin.sparkline_in_7d.price, coin.price_change_percentage_7d_in_currency >= 0);
        }
    });
});

/* ============================================
   AUTH SYSTEM — Login / Signup
   ============================================ */

function initAuth() {
    const overlay = document.getElementById('auth-overlay');
    const modal = document.getElementById('auth-modal');
    const closeBtn = document.getElementById('auth-close');
    const loginBtn = document.getElementById('login-btn');
    const signupBtn = document.getElementById('signup-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const tabLogin = document.getElementById('tab-login');
    const tabSignup = document.getElementById('tab-signup');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const switchToSignup = document.getElementById('switch-to-signup');
    const switchToLogin = document.getElementById('switch-to-login');
    const userProfile = document.getElementById('user-profile');
    const userAvatar = document.getElementById('user-avatar');
    const userName = document.getElementById('user-name');
    const signupPassword = document.getElementById('signup-password');
    const strengthFill = document.getElementById('strength-fill');
    const strengthLabel = document.getElementById('strength-label');

    // Check for existing session
    const currentUser = JSON.parse(localStorage.getItem('krypto_user'));
    if (currentUser) {
        showLoggedInState(currentUser);
    }

    // ---- Modal Open/Close ----
    function openModal(tab = 'login') {
        overlay.classList.add('active');
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
        switchTab(tab);
    }

    function closeModal() {
        overlay.classList.remove('active');
        modal.classList.remove('active');
        document.body.style.overflow = '';
        loginForm.reset();
        signupForm.reset();
        resetPasswordStrength();
    }

    loginBtn.addEventListener('click', () => openModal('login'));
    signupBtn.addEventListener('click', () => openModal('signup'));
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', closeModal);

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });

    // ---- Tab Switching ----
    function switchTab(tab) {
        if (tab === 'login') {
            tabLogin.classList.add('active');
            tabSignup.classList.remove('active');
            loginForm.style.display = 'block';
            signupForm.style.display = 'none';
        } else {
            tabSignup.classList.add('active');
            tabLogin.classList.remove('active');
            signupForm.style.display = 'block';
            loginForm.style.display = 'none';
        }
    }

    tabLogin.addEventListener('click', () => switchTab('login'));
    tabSignup.addEventListener('click', () => switchTab('signup'));
    switchToSignup.addEventListener('click', (e) => { e.preventDefault(); switchTab('signup'); });
    switchToLogin.addEventListener('click', (e) => { e.preventDefault(); switchTab('login'); });

    // ---- Password Strength ----
    function checkPasswordStrength(password) {
        let score = 0;
        if (password.length >= 6) score++;
        if (password.length >= 10) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        if (score <= 1) return 'weak';
        if (score <= 2) return 'fair';
        if (score <= 3) return 'good';
        return 'strong';
    }

    function resetPasswordStrength() {
        strengthFill.className = 'strength-fill';
        strengthLabel.className = 'strength-label';
        strengthLabel.textContent = '';
    }

    signupPassword.addEventListener('input', () => {
        const val = signupPassword.value;
        if (!val) {
            resetPasswordStrength();
            return;
        }
        const strength = checkPasswordStrength(val);
        strengthFill.className = 'strength-fill ' + strength;
        strengthLabel.className = 'strength-label ' + strength;
        strengthLabel.textContent = strength;
    });

    // ---- Password Visibility Toggle ----
    document.querySelectorAll('.password-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const input = document.getElementById(targetId);
            if (input.type === 'password') {
                input.type = 'text';
                btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
            } else {
                input.type = 'password';
                btn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
            }
        });
    });

    // ---- Toast ----
    function showToast(message, type = 'success') {
        const toast = document.getElementById('auth-toast');
        toast.textContent = message;
        toast.className = 'auth-toast ' + type + ' show';
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }

    // ---- Signup ----
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('signup-name').value.trim();
        const email = document.getElementById('signup-email').value.trim();
        const password = document.getElementById('signup-password').value;
        const confirm = document.getElementById('signup-confirm').value;

        if (password !== confirm) {
            showToast('Passwords do not match!', 'error');
            return;
        }

        if (password.length < 6) {
            showToast('Password must be at least 6 characters', 'error');
            return;
        }

        // Store user in localStorage
        const users = JSON.parse(localStorage.getItem('krypto_users') || '[]');
        const existing = users.find(u => u.email === email);
        if (existing) {
            showToast('An account with this email already exists', 'error');
            return;
        }

        const newUser = { name, email, password: btoa(password), createdAt: new Date().toISOString() };
        users.push(newUser);
        localStorage.setItem('krypto_users', JSON.stringify(users));

        // Auto login
        const session = { name, email };
        localStorage.setItem('krypto_user', JSON.stringify(session));
        showLoggedInState(session);
        closeModal();
        showToast('Welcome to Krypto, ' + name + '! 🚀');
    });

    // ---- Login ----
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        const users = JSON.parse(localStorage.getItem('krypto_users') || '[]');
        const user = users.find(u => u.email === email && atob(u.password) === password);

        if (!user) {
            showToast('Invalid email or password', 'error');
            return;
        }

        const session = { name: user.name, email: user.email };
        localStorage.setItem('krypto_user', JSON.stringify(session));
        showLoggedInState(session);
        closeModal();
        showToast('Welcome back, ' + user.name + '! 👋');
    });

    // ---- Logout ----
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('krypto_user');
        showLoggedOutState();
        showToast('You have been logged out');
    });

    // ---- UI State ----
    function showLoggedInState(user) {
        loginBtn.style.display = 'none';
        signupBtn.style.display = 'none';
        userProfile.style.display = 'flex';
        userAvatar.textContent = user.name.charAt(0).toUpperCase();
        userName.textContent = user.name.split(' ')[0];
    }

    function showLoggedOutState() {
        loginBtn.style.display = '';
        signupBtn.style.display = '';
        userProfile.style.display = 'none';
    }
}
