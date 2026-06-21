document.addEventListener('DOMContentLoaded', () => {
    const selectionView = document.getElementById('selection-view');
    const roadmapView = document.getElementById('roadmap-view');
    const achievementsTree = document.getElementById('achievements-tree');
    
    const roleTitle = document.getElementById('active-role-title');
    const roleDesc = document.getElementById('active-role-desc');
    const progressPercent = document.getElementById('progress-percent');
    const progressBarFill = document.getElementById('progress-bar-fill');
    
    const btnBack = document.getElementById('btn-back');
    const btnResetRole = document.getElementById('btn-reset-role');
    
    let currentRole = null;
    let pressTimer = null;
    const PRESS_DURATION = 1200; // Dauer in ms für das Gedrückthalten

    // Initialisierung der Klick-Events auf dem Titelbild-Grid
    document.querySelectorAll('.role-hotspot').forEach(hotspot => {
        hotspot.addEventListener('click', () => {
            const roleId = hotspot.getAttribute('data-role');
            openRoadmap(roleId);
        });
    });

    // Roadmap für eine Rolle öffnen
    function openRoadmap(roleId) {
        currentRole = roleId;
        const data = window.roleSkills[roleId];
        if (!data) return;

        roleTitle.textContent = data.title;
        roleDesc.textContent = data.desc;
        
        // Ansicht wechseln
        selectionView.classList.remove('active');
        roadmapView.classList.add('active');
        
        renderAchievements(data.items);
        updateProgress();
    }

    // Achievements rendern
    function renderAchievements(items) {
        achievementsTree.innerHTML = '';
        
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'skill-card';
            card.setAttribute('data-id', item.id);
            card.style.setProperty('--press-duration', `${PRESS_DURATION}ms`);
            
            // Status prüfen aus LocalStorage
            if (localStorage.getItem(`${currentRole}_${item.id}`) === 'unlocked') {
                card.classList.add('unlocked');
            }
            
            card.innerHTML = `
                <h3>${item.title}</h3>
                <p>${item.desc}</p>
            `;
            
            // Event-Listener für Gedrückthalten (Long-Press) einrichten
            setupLongPress(card, item.id);
            
            achievementsTree.appendChild(card);
        });
    }

    // Long Press Mechanik (Gedrückthalten für das "Golden Färben")
    function setupLongPress(card, id) {
        // Starte Aufladen
        const startPress = (e) => {
            if (card.classList.contains('unlocked')) return;
            e.preventDefault();
            card.classList.add('is-pressing');
            
            pressTimer = setTimeout(() => {
                card.classList.remove('is-pressing');
                card.classList.add('unlocked');
                localStorage.setItem(`${currentRole}_${id}`, 'unlocked');
                updateProgress();
                triggerPopEffect(card);
            }, PRESS_DURATION);
        };

        // Abbrechen bei Loslassen oder Verlassen der Karte
        const cancelPress = () => {
            clearTimeout(pressTimer);
            card.classList.remove('is-pressing');
        };

        // Desktop Events
        card.addEventListener('mousedown', startPress);
        card.addEventListener('mouseup', cancelPress);
        card.addEventListener('mouseleave', cancelPress);

        // Mobile/Tablet Support
        card.addEventListener('touchstart', startPress, { passive: false });
        card.addEventListener('touchend', cancelPress);
        card.addEventListener('touchcancel', cancelPress);
    }

    // Kleiner visueller Pop-Effekt beim Erreichen des Erfolgs
    function triggerPopEffect(card) {
        card.style.transform = 'scale(1.05)';
        setTimeout(() => {
            card.style.transform = 'translateY(-2px)';
        }, 150);
    }

    // Fortschrittsbalken und Prozentanzeige berechnen
    function updateProgress() {
        if (!currentRole) return;
        const items = window.roleSkills[currentRole].items;
        let unlockedCount = 0;
        
        items.forEach(item => {
            if (localStorage.getItem(`${currentRole}_${item.id}`) === 'unlocked') {
                unlockedCount++;
            }
        });
        
        const percent = items.length > 0 ? Math.round((unlockedCount / items.length) * 100) : 0;
        progressPercent.textContent = `${percent}% (${unlockedCount}/${items.length})`;
        progressBarFill.style.width = `${percent}%`;
    }

    // Zurück-Button Event
    btnBack.addEventListener('click', () => {
        roadmapView.classList.remove('active');
        selectionView.classList.add('active');
        currentRole = null;
    });

    // Reset-Button für die aktuelle Rolle
    btnResetRole.addEventListener('click', () => {
        if (!currentRole) return;
        if (confirm('Möchtest du alle Achievements dieser Rolle wirklich zurücksetzen?')) {
            const items = window.roleSkills[currentRole].items;
            items.forEach(item => {
                localStorage.removeItem(`${currentRole}_${item.id}`);
            });
            // Neu rendern
            renderAchievements(items);
            updateProgress();
        }
    });
});
