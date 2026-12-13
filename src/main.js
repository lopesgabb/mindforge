/**
 * Mentis: controle do app (rotas, páginas e módulos)
 */
// Só os ícones que o app usa (gerado por scripts/build-icons.mjs).
import './styles/fonts.css';
import './styles/icons.css';
import * as Storage from './data/storage.js';
import * as Utils from './core/utils.js';
import * as Audio from './core/audio.js';

import { renderHome } from './ui/pages/home.js';
import { renderDaily } from './ui/pages/daily.js';
import { renderTrain, renderCategoryExercises } from './ui/pages/train.js';
import { renderExercise } from './ui/pages/exercise.js';
// Páginas menos visitadas: baixadas só quando abertas.
const mindPages = () => import('./ui/pages/mind.js');
const bodyPages = () => import('./ui/pages/body.js');
const profilePages = () => import('./ui/pages/profile.js');
const assessmentPage = () => import('./ui/pages/assessment.js');
import { normalizeDifficulty } from './ui/categories.js';

let currentPage = 'home';

function navigateTo(hash) {
    if (typeof hash === 'string' && hash.startsWith('#')) {
        location.hash = hash;
    }
}

async function init() {
    try {
        await Storage.initStorage();
        const settings = await Storage.getSettings();
        Audio.setMuted(settings.sound === false);
    } catch (error) {
        console.error('Storage init failed', error);
        showFatalError();
        return;
    }
    // Sem espera artificial: a abertura só cobre o tempo de carregar os dados.
    const splash = document.getElementById('splash-screen');
    try {
        const profile = await Storage.getProfile();
        splash.classList.add('hidden');
        if (!profile) showSetup();
        else showApp();
    } catch (error) {
        console.error('Profile load failed', error);
        showFatalError();
        return;
    }
    if (Storage.isMemoryOnly()) showMemoryOnlyNotice();

    window.addEventListener('hashchange', handleRoute);
    document.addEventListener('click', (event) => {
        const navTarget = event.target.closest('[data-nav]');
        if (!navTarget) return;
        event.preventDefault();
        navigateTo(navTarget.dataset.nav);
    });
    setupOfflineIndicator();
}

function showMemoryOnlyNotice() {
    const note = document.createElement('div');
    note.className = 'memory-note';
    note.setAttribute('role', 'status');
    note.textContent = 'Este navegador não deixa o Mentis salvar aqui. Você pode treinar, mas o progresso some ao fechar a página.';
    document.body.appendChild(note);
}

function setupOfflineIndicator() {
    const banner = document.createElement('div');
    banner.className = 'offline-banner';
    banner.innerHTML = '<i class="ph ph-wifi-slash"></i> Sem conexão — seu progresso continua sendo salvo neste dispositivo';
    document.body.appendChild(banner);

    const update = () => banner.classList.toggle('visible', !navigator.onLine);
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
}

function showFatalError() {
    const splash = document.getElementById('splash-screen');
    splash.classList.remove('hidden');
    splash.innerHTML = `
        <div class="splash-content">
            <div class="splash-icon"><i class="ph ph-warning-circle"></i></div>
            <h1 class="splash-title">Não foi possível carregar</h1>
            <p class="splash-subtitle">O armazenamento local está indisponível.
            Verifique se o navegador permite dados de sites (modo privado pode bloquear) e tente novamente.</p>
            <button class="btn btn-primary btn-lg" id="retry-boot">Tentar novamente</button>
        </div>
    `;
    splash.querySelector('#retry-boot').addEventListener('click', () => location.reload());
}

function showSetup() {
    const setup = document.getElementById('setup-screen');
    setup.classList.remove('hidden');
    const nameInput = document.getElementById('setup-name');

    let starting = false;
    document.getElementById('setup-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        if (starting) return;
        starting = true;
        const name = nameInput.value.trim() || 'Jogador';
        await Storage.createProfile(name);
        setup.style.animation = 'fadeOut 0.4s ease forwards';
        setTimeout(() => {
            setup.classList.add('hidden');
            showApp();
        }, 400);
    });
    nameInput.focus();
}

function showApp() {
    document.getElementById('main-content').classList.remove('hidden');
    document.getElementById('bottom-nav').classList.remove('hidden');
    handleRoute();
}

const TITLES = {
    home: 'Início', daily: 'Treino do dia', train: 'Treinar', exercise: 'Exercício', habits: 'Hábitos',
    body: 'Treino intervalado', mind: 'Hábitos', assessment: 'Prova de entrada', dashboard: 'Progresso', profile: 'Perfil'
};
let routeCount = 0;

async function handleRoute() {
    Utils.clearTimers();
    const isFirstRoute = routeCount++ === 0;

    const hash = window.location.hash.slice(1) || 'home';
    const parts = hash.split('/');
    const page = parts[0];
    currentPage = page;
    updateNav(page);

    const container = getContainer();

    switch (page) {
        case 'home':        await renderHome(container); break;
        case 'daily':       await renderDaily(container); break;
        case 'train':
            if (parts[1]) await renderCategoryExercises(container, parts[1]);
            else await renderTrain(container);
            break;
        case 'exercise':    await renderExercise(container, parts[1], parts[2] === 'auto' ? 'auto' : normalizeDifficulty(parts[2])); break;
        case 'habits':      await (await mindPages()).renderHabits(container); break;
        case 'body':
            if (parts[1] === 'hiit') await (await bodyPages()).renderHIIT(container);
            else await (await mindPages()).renderHabits(container);
            break;
        case 'mind': {
            const m = await mindPages();
            if (parts[1] === 'breathing') await m.renderBreathing(container);
            else if (parts[1] === 'sleep') await m.renderSleep(container);
            else await m.renderHabits(container);
            break;
        }
        case 'assessment':  await (await assessmentPage()).renderAssessment(container); break;
        case 'dashboard':   await (await profilePages()).renderDashboard(container); break;
        case 'profile':     await (await profilePages()).renderProfile(container); break;
        default:            await renderHome(container);
    }

    document.title = `${TITLES[page] || 'Início'} · Mentis`;
    // Em navegação interna, leva o foco (e o leitor de tela) para o título da nova tela.
    if (!isFirstRoute) {
        const heading = container.querySelector('h1, h2');
        if (heading) {
            heading.setAttribute('tabindex', '-1');
            heading.focus({ preventScroll: true });
        }
    }
}

function updateNav(page) {
    document.querySelectorAll('.nav-item').forEach(item => {
        const itemPage = item.dataset.page;
        const active = itemPage === page ||
            (page === 'exercise' && itemPage === 'train') ||
            ((page === 'daily' || page === 'assessment') && itemPage === 'home') ||
            ((page === 'body' || page === 'mind') && itemPage === 'habits');
        item.classList.toggle('active', active);
        if (active) item.setAttribute('aria-current', 'page');
        else item.removeAttribute('aria-current');
    });
}

function getContainer() {
    const container = document.getElementById('page-container');
    window.scrollTo(0, 0);
    return container;
}

document.addEventListener('DOMContentLoaded', () => {
    init();
});
