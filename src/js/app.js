// const { initThreePreview, stopThreePreview } = require('./three-preview.js');
const initThreePreview = () => console.log("Three.js preview disabled");
const stopThreePreview = () => { };

const appContainer = document.getElementById('app');

const state = {
    currentTheme: 'dark',
    currentPage: 'home',
    isLoggedIn: false,
    selectedExercise: null
};

const components = {
    sidebar: () => `
        <nav class="sidebar">
            <div class="logo-section">
                <h2>InMo</h2>
            </div>
            <div class="nav-menu">
                <a href="#" class="nav-item ${state.currentPage === 'home' ? 'active' : ''}" data-page="home">
                    <span>🏠</span> Home
                </a>
                <a href="#" class="nav-item ${state.currentPage === 'exercise' ? 'active' : ''}" data-page="exercise">
                    <span>💪</span> Exercise
                </a>
                <a href="#" class="nav-item ${state.currentPage === 'about' ? 'active' : ''}" data-page="about">
                    <span>💡</span> About Us
                </a>
                <a href="#" class="nav-item ${state.currentPage === 'profile' ? 'active' : ''}" data-page="profile">
                    <span>👤</span> Profile
                </a>
            </div>
            <div class="bottom-section">
                <a href="#" class="nav-item" data-page="help"><span>❓</span> Help</a>
                <a href="#" class="nav-item" data-page="logout"><span>🚪</span> Logout</a>
                <div class="theme-toggle">
                    <span>${state.currentTheme === 'dark' ? '🌙 Dark' : '☀️ Light'}</span>
                    <div class="toggle-btn" id="theme-toggle-btn">
                        <div class="toggle-circle"></div>
                    </div>
                </div>
            </div>
        </nav>
    `,
    home: () => `
        <main class="main-content">
            <header>
                <h1>Welcome to InMo!</h1>
                <p class="text-muted">"Your only limit is you."</p>
            </header>
            
            <div class="dashboard-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin-top: 2rem;">
                <div class="glass-card">
                    <h3>Today's Progress</h3>
                    <p style="font-size: 2rem; margin: 1rem 0; color: var(--primary);">85%</p>
                    <p class="text-muted">You're almost there! 15% more to hit your goal.</p>
                </div>
                <div class="glass-card">
                    <h3>Active Streak</h3>
                    <p style="font-size: 2rem; margin: 1rem 0; color: var(--primary);">12 Days</p>
                    <p class="text-muted">Consistency is key. Keep it up!</p>
                </div>
            </div>
        </main>
    `,
    exercise: () => `
        <main class="main-content">
            <h1>Select Exercise</h1>
            <div class="exercise-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 2rem; margin-top: 2rem;">
                ${['Plank', 'Side Plank', 'Side Wall Situps'].map(ex => `
                    <div class="glass-card exercise-card" data-exercise="${ex}" style="text-align: center; cursor: pointer;">
                        <div class="exercise-icon" style="font-size: 3rem; margin-bottom: 1rem;">💪</div>
                        <h3>${ex}</h3>
                        <p class="text-muted" style="margin: 1rem 0;">Real-time posture correction available.</p>
                        <button class="primary-btn">View 3D Preview</button>
                    </div>
                `).join('')}
            </div>

            ${state.selectedExercise ? `
            <div class="modal-overlay" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: rgba(0,0,0,0.8); display: flex; align-items: center; justify-content: center; z-index: 1000;">
                <div class="glass-card modal-content" style="width: 80%; height: 80%; display: flex; flex-direction: row; gap: 2rem; padding: 2rem; position: relative;">
                    <button id="close-modal" style="position: absolute; top: 1rem; right: 1rem; background: transparent; color: white; font-size: 1.5rem;">✕</button>
                    <div id="three-container" style="flex: 1; min-height: 400px; background: var(--bg); border-radius: var(--radius-md);"></div>
                    <div class="exercise-details" style="flex: 1; display: flex; flex-direction: column; justify-content: space-between;">
                        <div>
                            <h2 style="font-size: 2.5rem; margin-bottom: 1rem;">${state.selectedExercise}</h2>
                            <p class="text-muted" style="font-size: 1.1rem; line-height: 1.6;">
                                Improve your core strength and stability with the ${state.selectedExercise}. 
                                Maintain a straight line from head to heels. InMo AI will track your posture 
                                and provide real-time feedback.
                            </p>
                        </div>
                        <button class="primary-btn" id="start-exercise-btn" style="width: 100%; font-size: 1.2rem; padding: 1.2rem;">Start Exercise</button>
                    </div>
                </div>
            </div>
            ` : ''}
        </main>
    `,
    camera: () => `
        <main class="main-content" style="display: flex; flex-direction: column; height: 100%;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem;">
                <h1>${state.selectedExercise} Analysis</h1>
                <button class="primary-btn" id="stop-exercise-btn" style="background: var(--dark-accent);">Stop Session</button>
            </div>
            
            <div style="display: flex; gap: 2rem; flex: 1;">
                <div class="glass-card" style="flex: 2; position: relative; overflow: hidden; background: #000;">
                    <video id="webcam" autoplay playsinline style="width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1);"></video>
                    <div id="feedback-overlay" style="position: absolute; bottom: 2rem; left: 2rem; right: 2rem; padding: 1.5rem; border-radius: var(--radius-md); background: rgba(0,0,0,0.6); backdrop-filter: blur(10px); border-left: 5px solid var(--primary);">
                        <h2 id="feedback-text" style="color: white; margin-bottom: 0.5rem;">Initializing AI...</h2>
                        <div style="display: flex; gap: 2rem;">
                            <span id="hip-angle-disp">Hip: --°</span>
                            <span id="arm-angle-disp">Arm: --°</span>
                            <span id="leg-angle-disp">Leg: --°</span>
                        </div>
                    </div>
                </div>
                
                <div class="glass-card" style="flex: 1; display: flex; flex-direction: column; gap: 2rem;">
                    <h3>Instructions</h3>
                    <ul style="color: var(--text-muted); line-height: 1.8; padding-left: 1.5rem;">
                        <li>Ensure you are fully visible to the camera.</li>
                        <li>Side profile works best for ${state.selectedExercise}.</li>
                        <li>Follow the AI's real-time feedback below.</li>
                    </ul>
                    <div style="margin-top: auto;">
                        <h3 style="margin-bottom: 1rem;">Session Stats</h3>
                        <p class="text-muted">Perfect Form Time: <span id="perfect-time" style="color: var(--primary);">0s</span></p>
                    </div>
                </div>
            </div>
        </main>
    `
};

function render() {
    if (!state.isLoggedIn) {
        renderLogin();
        return;
    }

    appContainer.innerHTML = `
        ${components.sidebar()}
        <div id="page-content">
            ${components[state.currentPage] ? components[state.currentPage]() : '<h1>Page under construction</h1>'}
        </div>
    `;

    attachEventListeners();
}

function renderLogin() {
    appContainer.innerHTML = `
        <div class="login-container" style="display: flex; align-items: center; justify-content: center; width: 100vw; height: 100vh;">
            <div class="glass-card" style="width: 400px; padding: 3rem;">
                <h2 style="margin-bottom: 2rem; text-align: center;">InMo Login</h2>
                <div style="margin-bottom: 1.5rem;">
                    <label style="display: block; margin-bottom: 0.5rem; color: var(--text-muted);">Username</label>
                    <input type="text" style="width: 100%; padding: 0.8rem; background: var(--bg); border: 1px solid var(--glass-border); border-radius: var(--radius-sm); color: white;">
                </div>
                <div style="margin-bottom: 2rem;">
                    <label style="display: block; margin-bottom: 0.5rem; color: var(--text-muted);">Password</label>
                    <input type="password" style="width: 100%; padding: 0.8rem; background: var(--bg); border: 1px solid var(--glass-border); border-radius: var(--radius-sm); color: white;">
                </div>
                <button class="primary-btn" id="login-btn" style="width: 100%;">Login</button>
            </div>
        </div>
    `;

    document.getElementById('login-btn').addEventListener('click', () => {
        state.isLoggedIn = true;
        render();
    });
}

function attachEventListeners() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const page = e.currentTarget.dataset.page;
            if (page === 'logout') {
                state.isLoggedIn = false;
                state.selectedExercise = null;
                stopThreePreview();
            } else if (components[page]) {
                state.currentPage = page;
                state.selectedExercise = null;
                stopThreePreview();
            }
            render();
        });
    });

    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
        state.currentTheme = state.currentTheme === 'dark' ? 'light' : 'dark';
        document.body.className = `${state.currentTheme}-theme`;
        render();
    });

    document.querySelectorAll('.exercise-card').forEach(card => {
        card.addEventListener('click', (e) => {
            state.selectedExercise = e.currentTarget.dataset.exercise;
            render();
            initThreePreview('three-container');
        });
    });

    document.getElementById('close-modal')?.addEventListener('click', () => {
        state.selectedExercise = null;
        stopThreePreview();
        render();
    });

    const { ipcRenderer } = require('electron');

    document.getElementById('start-exercise-btn')?.addEventListener('click', () => {
        state.currentPage = 'camera';
        render();
        initWebcam();
        ipcRenderer.send('start-exercise', state.selectedExercise);
    });

    document.getElementById('stop-exercise-btn')?.addEventListener('click', () => {
        ipcRenderer.send('stop-exercise');
        state.currentPage = 'exercise';
        state.selectedExercise = null;
        render();
    });

    if (state.currentPage === 'camera') {
        ipcRenderer.on('exercise-data', (event, data) => {
            const feedbackText = document.getElementById('feedback-text');
            const hipDisp = document.getElementById('hip-angle-disp');
            const armDisp = document.getElementById('arm-angle-disp');
            const legDisp = document.getElementById('leg-angle-disp');

            if (feedbackText) feedbackText.innerText = data.status;
            if (hipDisp) hipDisp.innerText = `Hip: ${data.angles.hip || '--'}°`;
            if (armDisp) armDisp.innerText = `Arm: ${data.angles.arm || '--'}°`;
            if (legDisp) legDisp.innerText = `Leg: ${data.angles.leg || '--'}°`;

            const overlay = document.getElementById('feedback-overlay');
            if (overlay) {
                overlay.style.borderLeftColor = data.perfect ? '#00FF00' : 'var(--primary)';
            }
        });
    }
}

async function initWebcam() {
    const video = document.getElementById('webcam');
    if (!video) return;
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        video.srcObject = stream;
    } catch (e) {
        console.error("Camera failed:", e);
    }
}


// Initial Render
document.body.className = `${state.currentTheme}-theme`;
render();
