/**
 * MindForge - Mind Page
 */
import * as Storage from '../../data/storage.js';
import { Mindfulness } from '../../mindfulness/index.js';

export async function renderMind(container) {
    container.innerHTML = `
        <div class="page-header" style="animation: fadeInUp 0.4s ease;">
            <h1><i class="ph ph-flower-lotus"></i> Mente</h1>
            <p>Higiene mental, foco e otimização do sono</p>
        </div>

        <div class="module-card" data-nav="#mind/breathing" style="animation: fadeInUp 0.5s ease;">
            <div class="module-card-icon" style="background: rgba(34, 197, 94, 0.1);"><i class="ph ph-wind"></i></div>
            <div class="module-card-info">
                <h3>Respiração Guiada</h3>
                <p>Aumente substância cinzenta no córtex pré-frontal. Melhore foco e memória episódica.</p>
            </div>
        </div>

        <div class="module-card" data-nav="#mind/sleep" style="animation: fadeInUp 0.55s ease;">
            <div class="module-card-icon" style="background: rgba(139, 92, 246, 0.1);"><i class="ph ph-moon"></i></div>
            <div class="module-card-info">
                <h3>Registro de Sono</h3>
                <p>Sono de qualidade: o sistema glinfático limpa toxinas e consolida memórias.</p>
            </div>
        </div>

        <div class="glass-card" style="animation: fadeInUp 0.6s ease;">
            <h3 class="section-title" style="margin-bottom: var(--sp-md);"><i class="ph ph-flask"></i> Como mindfulness ajuda</h3>
            <div style="display: flex; flex-direction: column; gap: var(--sp-md); font-size: var(--fs-sm); color: var(--text-secondary); line-height: 1.6;">
                <div style="display:flex; gap: var(--sp-md); align-items:flex-start;">
                    <span style="font-size:1.3rem;"><i class="ph ph-brain"></i></span>
                    <span>10-20 min de atenção focada <strong style="color:var(--text-accent);">aumenta substância cinzenta</strong> no córtex pré-frontal</span>
                </div>
                <div style="display:flex; gap: var(--sp-md); align-items:flex-start;">
                    <span style="font-size:1.3rem;"><i class="ph ph-moon"></i></span>
                    <span>7-9h de sono por noite são <strong style="color:var(--text-accent);">cruciais para consolidação da memória</strong> e fluência de inteligência</span>
                </div>
                <div style="display:flex; gap: var(--sp-md); align-items:flex-start;">
                    <span style="font-size:1.3rem;"><i class="ph ph-lightning"></i></span>
                    <span>Mindfulness <strong style="color:var(--text-accent);">diminui alarmes falsos</strong> e melhora retenção de informações</span>
                </div>
            </div>
        </div>
    `;
}

export async function renderBreathing(container) {
    const breathing = Mindfulness.breathing;
    container.innerHTML = `
        <div class="back-header" style="animation: fadeInUp 0.3s ease;">
            <button class="exercise-back-btn" data-nav="#mind">←</button>
            <h2><i class="ph ph-wind"></i> Respiração</h2>
        </div>
        <div id="breathing-container"></div>
    `;

    const bc = container.querySelector('#breathing-container');
    breathing.renderSelector(bc, (technique, seconds) => {
        breathing.renderSession(bc, technique, seconds, async (elapsed, cycles) => {
            await Storage.addXP(20);
            await Storage.updateCategoryStats('mindfulness', 80);
            await Storage.updateGeneralStats(elapsed, 1, 1);

            bc.innerHTML = `
                <div class="results-container">
                    <div class="results-icon"><i class="ph ph-flower-lotus"></i></div>
                    <div class="results-title">Sessão Completa!</div>
                    <div class="results-detail">${technique.name} — ${Math.floor(elapsed / 60)}min • ${cycles} ciclos</div>
                    <div class="results-xp">+20 XP <i class="ph ph-lightning"></i></div>
                    <div class="results-actions">
                        <button class="btn btn-primary btn-block" data-nav="#mind/breathing">Nova Sessão <i class="ph ph-arrows-clockwise"></i></button>
                        <button class="btn btn-ghost btn-block" data-nav="#mind">Voltar</button>
                    </div>
                </div>
            `;
        });
    });
}

export async function renderSleep(container) {
    container.innerHTML = `
        <div class="back-header" style="animation: fadeInUp 0.3s ease;">
            <button class="exercise-back-btn" data-nav="#mind">←</button>
            <h2><i class="ph ph-moon"></i> Sono</h2>
        </div>
        <div id="sleep-container"></div>
    `;

    await Mindfulness.sleep.renderMain(container.querySelector('#sleep-container'));
}
