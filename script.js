'use strict';

let main = document.getElementById('main');
let textContainer = document.getElementById('text-container');
let resultsContainer = document.getElementById('results');
let levelSelector = document.getElementById('level-selector');
let wpmText = document.getElementById('wpm');
let accuracyText = document.getElementById('accuracy');
let timeText = document.getElementById('time');

let leaderboardHtmlArr = [
    document.getElementsByClassName('leaderboard-first'),
    document.getElementsByClassName('leaderboard-second'),
    document.getElementsByClassName('leaderboard-third'),
];
const invalidKeys = 'F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Escape Tab CapsLock Shift Control Alt Meta ArrowLeft ArrowRight ArrowDown ArrowUp Enter'.split(
    ' ',
);

// Level texts: progressively harder with increasing length
const levels = {
  1: 'The quick brown fox jumps over the lazy dog. Typing helps you learn focus. Practice makes your typing better. Keep your hands steady on the keyboard. Accuracy is more important than speed.',

  2: 'Typing is an essential computer skill. It helps in writing faster and clearly. Regular practice builds consistency. Look at the screen instead of the keyboard. Stay relaxed while typing. Avoid unnecessary hand movement.',

  3: 'Good typing posture keeps you comfortable. Place both hands properly on the keys. Do not press keys too hard. Smooth motion improves your accuracy. Focus on each word while typing. Practice will slowly increase your speed. Avoid common mistakes and keep calm.',

  4: 'Typing involves both accuracy and rhythm. Try to match your typing speed with your thoughts. Keep your fingers close to the home row. Do not rush through sentences. Learn to correct mistakes without pausing too much. Regular typing practice improves coordination. You can try different typing lessons. ',

  5: 'Typing every day makes a visible difference. The best way to learn is by repetition. Always focus on writing clearly and correctly. Start slowly and gain confidence. Over time, your speed will naturally rise. Accuracy should remain your main goal. Make sure your wrists are straight and relaxed. Avoid distractions while practicing. ',

  6: 'Typing practice improves attention and timing. Consistent training builds strong memory of key positions. Try to reduce the number of mistakes. Focus on words rather than individual letters. Smooth typing feels like a natural motion. Check your progress after each test. Adjust your chair height to stay comfortable. A clear and calm mind types better.',

  7: 'Typing quickly requires calm concentration. Your goal should be steady progress. Avoid hitting keys too fast. Keep your shoulders and arms relaxed. The more you type, the better you understand patterns. Accuracy must come before speed. Avoid repeating the same mistakes. Short typing tests help track improvement. Focus on one paragraph at a time. ',

  8: 'Typing for longer durations builds endurance. Do not overstrain your fingers or eyes. Focus on smooth and accurate strokes. Avoid jerky movements while typing fast. Check your spelling as you type. Practice with short stories or articles. Always maintain a straight posture. Observe your typing speed daily. Try not to correct every mistake immediately. ',

  9: 'Typing practice trains your mind and hands to work together. Avoid overthinking while typing sentences. Stay calm and continue typing without hesitation. Make sure your back is straight. Your eyes should stay at screen level. Avoid twisting your wrists. Small steps create lasting progress. Try different texts each day for variety. Speed increases with control, not force. ',

  10: 'Typing at high levels needs patience and consistency. You should now focus on balance and control. Long paragraphs will test your accuracy and speed. Take your time to type correctly. Adjust your hand position whenever needed. Keep breathing normally while typing. Small improvements lead to major results. Use both hands equally on the keyboard. The more you type, the more natural it feels. Stay calm during longer tests.'
};

let currentLevel = 1;
let text = levels[currentLevel];
let textArr = text.split('');
let htmlArr = [];
let errors = [];
let assessmentTimer = null;
let assessmentTimeLeft = 60;
let isAssessmentMode = false;
let timerDisplay = document.getElementById('timer-display');
let timerValue = document.getElementById('timer-value');
// store the most recent score object so UI buttons can reference it
let lastScore = null;
let resultsPanelTimer = null;
let toastTimer = null;

function renderText() {
    // Build the span-backed HTML for interactive typing
    htmlArr = textArr.map((item, index) => {
        if (item === ' ') {
            return `<span class="space" data-index="${index}">${item}</span>`;
        }
        return `<span class="char" data-index="${index}">${item}</span>`;
    });

    // Populate all visible text containers with interactive spans
    const containers = document.querySelectorAll('.text-container');
    console.log(`renderText: Found ${containers.length} text containers, rendering ${htmlArr.length} characters`);
    containers.forEach((el, idx) => {
        try {
            if (el && el.innerHTML !== undefined) {
                el.innerHTML = htmlArr.join('');
                // add active cursor to first char
                const firstSpan = el.querySelector('[data-index="0"]');
                if (firstSpan) {
                    firstSpan.classList.add('active');
                    console.log(`renderText: Container ${idx} - first span found and active class added`);
                } else {
                    console.warn(`renderText: Container ${idx} - first span NOT found`);
                }
            }
        } catch (e) { 
            console.warn('renderText: error populating container', e);
        }
    });
}

// Initial render on page load
try {
    renderText();
    console.log('Initial renderText() called at script load');
} catch (e) {
    console.error('Initial renderText() failed:', e);
}

/* Reset test state to initial for the current level */
function resetTest() {
    // clear timers
    try {
        if (repeat) { clearInterval(repeat); repeat = null; }
    } catch (e) {}
    try { if (assessmentTimer) { clearInterval(assessmentTimer); assessmentTimer = null; } } catch(e){}

    firstTime = true;
    currentPos = 0;
    backspaceNeeded = false;
    currentTime = 0;
    errors = [];

    // set text for current level
    text = levels[currentLevel] || '';
    textArr = text.split('');

    // reset timer display - use 100s for level 10, otherwise 60s
    assessmentTimeLeft = currentLevel === 10 ? 100 : 60;
    if (timerValue) timerValue.textContent = assessmentTimeLeft;
    // Update ALL timer value elements
    document.querySelectorAll('#timer-value').forEach(el => {
        el.textContent = assessmentTimeLeft;
    });
    if (timerDisplay) timerDisplay.style.display = isAssessmentMode ? 'block' : 'none';

    // render text and reset UI
    renderText();
    if (main) main.style.display = 'block';
    if (resultsContainer) resultsContainer.style.display = 'none';
}
fetch("save_score.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: `username=${username}&wpm=${wpm}&accuracy=${accuracy}`
});
fetch("get_leaderboard.php")
  .then(res => res.json())
  .then(data => {
      console.log(data); // Show it or display in table
  });


/* Select a difficulty level and prepare test */
function selectLevel(level) {
    if (!levels[level]) return;
    currentLevel = level;
    // Update active button UI
    document.querySelectorAll('.level-btn').forEach(b => {
        try { b.classList.toggle('active', parseInt(b.dataset.level) === level); } catch(e){}
    });

    isAssessmentMode = (level === 10);
    assessmentTimeLeft = isAssessmentMode ? 100 : 60; // 100s for level 10
    if (timerValue) {
        timerValue.textContent = assessmentTimeLeft;
    }
    // Update ALL timer value elements
    document.querySelectorAll('#timer-value').forEach(el => {
        el.textContent = assessmentTimeLeft;
    });
    // show/hide any timer display elements and add assessment highlight class when level 10
    document.querySelectorAll('.timer-display, #timer-display').forEach(el => {
        try {
            el.style.display = isAssessmentMode ? 'block' : 'none';
            el.classList.toggle('assessment-highlight', isAssessmentMode);
        } catch (e) {}
    });

    // reset and render
    resetTest();
}
let firstTime = true;
let currentPos = 0;
let backspaceNeeded = false;
let currentTime = 0;
let repeat;

// Level button listeners - attach/reattach when DOM updates
function attachLevelButtonListeners() {
    document.querySelectorAll('.level-btn').forEach(btn => {
        btn.removeEventListener('click', handleLevelButtonClick);
        btn.addEventListener('click', handleLevelButtonClick);
    });
}

function handleLevelButtonClick(e) {
    const level = parseInt(e.target.dataset.level);
    if (!isNaN(level)) {
        selectLevel(level);
    }
}

attachLevelButtonListeners();

document.addEventListener('keydown', event => {
    // prevent page scrolling/navigation for space and Backspace when typing
    if (event.key === ' ') {
        event.preventDefault();
    }
    if (event.key === 'Backspace') {
        event.preventDefault();
    }
    if (firstTime) {
        firstTime = false;
        console.log('TEST STARTED');
        repeat = setInterval(() => currentTime++, 1000);

        // Start assessment timer for level 10
        if (isAssessmentMode) {
            assessmentTimer = setInterval(() => {
                assessmentTimeLeft--;
                if (timerValue) timerValue.textContent = assessmentTimeLeft;
                // Update ALL timer value elements
                document.querySelectorAll('#timer-value').forEach(el => {
                    el.textContent = assessmentTimeLeft;
                });
                
                // Time is up - end assessment
                if (assessmentTimeLeft <= 0) {
                    clearInterval(assessmentTimer);
                    clearInterval(repeat);
                    handleEnd();
                }
            }, 1000);
        }
    }
    // don't filter by event.location - allow Backspace and other keys reliably
    if (!invalidKeys.includes(event.key)) {
        console.log(`Key pressed: "${event.key}", currentPos: ${currentPos}, textArr length: ${textArr.length}`);
        handleKey(event.key);
    }
});

/*
  Fix: allow normal typing (space/backspace/etc.) when focus is inside
  an input/textarea/contenteditable by short-circuiting other handlers.
  This capturing listener runs before other handlers and prevents them
  from intercepting keys meant for form fields.
*/
document.addEventListener(
  'keydown',
  function (e) {
    const active = document.activeElement;
    if (!active) return;
    const tag = (active.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || active.isContentEditable) {
      // let the browser handle the key normally inside form fields,
      // and stop other JS listeners from interfering.
      e.stopImmediatePropagation();
      return;
    }
  },
  true // useCapture
);

function handleKey(key) {
    // Find the active text container - prefer visible one
    let activeContainer = document.querySelector('.text-container:not([style*="display: none"])');
    if (!activeContainer) {
        activeContainer = document.querySelector('.text-container');
    }
    
    if (!activeContainer) {
        console.warn('No text container found');
        return;
    }
    
    // Search for span within the active container
    let spanEl = activeContainer.querySelector(`[data-index="${currentPos}"]`);
    if (!spanEl) {
        console.warn(`Span not found for position ${currentPos}. Total chars: ${textArr.length}`);
        return;
    }
    
    let span = spanEl.style;
    if (!backspaceNeeded) {
        // normalize printable keys to allow typing without matching case
        const expected = textArr[currentPos];
        const isPrintable = key.length === 1 || key === ' ';
        const matches = isPrintable
            ? key.toLowerCase() === expected.toLowerCase()
            : key === expected;

        if (matches) {
            span.color = 'green';
            // move active cursor forward
            spanEl.classList.remove('active');
            currentPos++;
            if (currentPos < textArr.length) {
                let next = activeContainer.querySelector(`[data-index="${currentPos}"]`);
                if (next) {
                    next.classList.add('active');
                    console.log(`Cursor moved to position ${currentPos}`);
                } else {
                    console.warn(`Next span not found for position ${currentPos}`);
                }
            }
        } else {
            if (textArr[currentPos] === ' ') {
                span.backgroundColor = 'red';
            } else {
                span.color = 'red';
            }
            backspaceNeeded = true;
            errors.push(textArr[currentPos]);
            console.log(`Error: Expected "${textArr[currentPos]}" but got "${key}". Total errors: ${errors.length}`);
        }
    } else {
        if (key === 'Backspace') {
            if (textArr[currentPos] === ' ') {
                span.backgroundColor = 'transparent';
            } else {
                span.color = 'black';
            }
            backspaceNeeded = false;
            // ensure active cursor stays on current pos
            spanEl.classList.add('active');
        } else {
            // If the user types the correct character despite the mistake, accept it (auto-correct)
            const expected = textArr[currentPos];
            const isPrintable = key.length === 1 || key === ' ';
            const matchesNow = isPrintable
                ? key.toLowerCase() === expected.toLowerCase()
                : key === expected;
            if (matchesNow) {
                if (textArr[currentPos] === ' ') {
                    span.backgroundColor = 'transparent';
                } else {
                    span.color = 'green';
                }
                // clear error state and move on
                backspaceNeeded = false;
                if (errors.length) errors.pop();
                spanEl.classList.remove('active');
                currentPos++;
                if (currentPos < textArr.length) {
                    let next = activeContainer.querySelector(`[data-index="${currentPos}"]`);
                    if (next) {
                        next.classList.add('active');
                        console.log(`Cursor moved to position ${currentPos} (auto-correct)`);
                    } else {
                        console.warn(`Next span not found for position ${currentPos}`);
                    }
                }
            }
        }
    }
    if (currentPos === textArr.length) {
        clearInterval(repeat);
        if (repeat) repeat = null;
        handleEnd();
        if (wpmText && accuracyText && timeText) {
            showResultsUI(wpmText.innerHTML, accuracyText.innerHTML, timeText.innerHTML);
        }
        return;
    }
}
function handleEnd() {
    // Clear any active timers
    if (assessmentTimer) {
        clearInterval(assessmentTimer);
        assessmentTimer = null;
    }

    let wpm = Math.floor(textArr.length / 5 / (currentTime / 60));
    
    // Calculate accuracy based on position reached and errors made
    // Accuracy = (characters_typed_correctly / total_characters) * 100
    // Characters_typed_correctly = (characters_typed - errors_made)
    let charsTyped = currentPos; // Number of characters user reached
    let charsMissed = Math.max(0, textArr.length - currentPos); // Characters not completed
    let accuracy = Math.max(0, Math.floor(((charsTyped - errors.length) / textArr.length) * 100));
    
    console.log(`Test ended: WPM=${wpm}, Accuracy=${accuracy}%, Errors=${errors.length}, Chars typed=${charsTyped}, Total Chars=${textArr.length}, Chars Missed=${charsMissed}`);
    
    let multiples = Math.floor(currentTime / 60);
    let seconds = currentTime - multiples * 60;
    const timeStr = isAssessmentMode
        ? `${multiples} m ${seconds} s (Time Used: ${100 - assessmentTimeLeft}s)`
        : `${multiples} m ${seconds} s`;

    if (wpmText) wpmText.innerHTML = `${wpm} wpm`;
    if (accuracyText) accuracyText.innerHTML = `${accuracy}%`;
    if (timeText) timeText.innerHTML = timeStr;
    
    // Update rank badge and emoji display BEFORE redirect
    showResultsUI(`${wpm} wpm`, accuracy, timeStr);

    // Persist this score and update leaderboard (attach username if logged in)
    const username = localStorage.getItem('currentUser') || 'Guest';
    const score = {
        username: username,
        wpm: Number(wpm) || 0,
        accuracy: Number(accuracy) || 0,
        minutes: multiples,
        seconds: seconds,
        timeStr: timeStr,
        date: new Date().toISOString(),
    };
    // remember last score so UI controls can show it on demand
    try { lastScore = score; } catch (e) { lastScore = null; }
    // Save the level so retake can use it
    try { localStorage.setItem('lastLevel', String(currentLevel)); } catch (e) {}
    try { saveScoreToStorage(score); } catch (e) { console.error('saveScore error', e); }
    // persist lastScore for the dedicated results page to read
    try { localStorage.setItem('lastScore', JSON.stringify(score)); } catch (e) { console.error('failed to save lastScore', e); }
    // Also save to the unified leaderboard key and update leaderboard UI
    try {
        const uname = localStorage.getItem('currentUser') || localStorage.getItem('loggedInUser') || 'Guest';
        saveScoreToLeaderboard(uname, Number(wpm) || 0, Number(accuracy) || 0);
        renderLeaderboard();
        // show ephemeral toast that the score was saved
        try { showToast('Score saved to leaderboard'); } catch (e) {}
    } catch (e) { /* ignore */ }

    // Redirect to a dedicated results page so user sees full result view
    try {
        // small delay so the current UI updates and storage write complete
        setTimeout(() => {
            window.location.href = 'result.html';
        }, 350);
    } catch (e) { console.error('redirect failed', e); }

    // Populate the mini-results summary (dashboard/test compact area)
    try {
        const mini = document.getElementById('mini-results');
        const mw = document.getElementById('mini-wpm');
        const ma = document.getElementById('mini-accuracy');
        const mt = document.getElementById('mini-time');
        if (mw) mw.textContent = `${wpm} wpm`;
        if (ma) ma.textContent = `${accuracy}%`;
        if (mt) mt.textContent = isAssessmentMode ? `${multiples} m ${seconds} s` : `${multiples} m ${seconds} s`;
        if (mini) mini.style.display = 'flex';
    } catch (e) { /* ignore */ }

    // notify the recent/leaderboard UI module so it updates the "recents" and fills placeholders
    if (window.typingUI && typeof window.typingUI.registerResult === 'function') {
        // registerResult(wpm, accuracy, time) - it will call handleNewResult internally
        window.typingUI.registerResult(wpm, `${accuracy}%`, timeStr);
    }

    main.style.display = 'none';
    resultsContainer.style.display = 'flex';
    // show the Show Results button (if present) so user can open the floating panel
    try { const sr = document.getElementById('show-results-btn'); if (sr) sr.style.display = 'inline-block'; } catch (e) {}
}

/* Save score to a simple leaderboard in localStorage (user-requested format) */
function saveScoreToLeaderboard(username, wpm, accuracy) {
    try {
        let leaderboard = [];
        try { leaderboard = JSON.parse(localStorage.getItem('leaderboard')) || []; } catch (e) { leaderboard = []; }
        leaderboard.push({ username: username || 'Guest', wpm: Number(wpm) || 0, accuracy: Number(accuracy) || 0, timestamp: Date.now() });
        leaderboard.sort((a, b) => b.wpm - a.wpm);
        localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
    } catch (e) { console.error('saveScoreToLeaderboard error', e); }
}

/* Render the leaderboard into #leaderboard-list and fallback placeholders */
function renderLeaderboard() {
    try {
        const leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
        const list = document.getElementById('leaderboard-list');
        const empty = document.getElementById('leaderboard-empty');
        if (list && empty) {
            if (!Array.isArray(leaderboard) || leaderboard.length === 0) {
                list.style.display = 'none';
                empty.style.display = 'block';
                list.innerHTML = '';
            } else {
                empty.style.display = 'none';
                list.style.display = 'block';
                list.innerHTML = '';
                leaderboard.forEach((entry, index) => {
                    const { emoji } = getRankAndEmoji(entry.wpm || 0);
                    list.innerHTML += `\n                        <div style="display:grid; grid-template-columns:50px 40px 1fr 100px 100px; padding:12px 20px; border-bottom:1px solid #eee; align-items:center;">\n                            <div>${index + 1}</div>\n                            <div style="font-size:1.3rem; text-align:center;">${emoji}</div>\n                            <div>${escapeHtml(entry.username)}</div>\n                            <div>${escapeHtml(entry.wpm)} wpm</div>\n                            <div>${escapeHtml(entry.accuracy)}%</div>\n                        </div>`;
                });
            }
        }

        // Also update legacy placeholders used on the Test page (if present)
        const top = leaderboard.slice(0, 3);
        const classes = ['leaderboard-first', 'leaderboard-second', 'leaderboard-third'];
        classes.forEach((cls, idx) => {
            const els = document.getElementsByClassName(cls);
            if (!els || els.length === 0) return;
            if (top[idx]) {
                els[0].textContent = `${idx + 1}. ${top[idx].username} — ${top[idx].wpm} wpm`;
                for (let j = 1; j < els.length; j++) {
                    if (j === 1) els[j].textContent = top[idx].wpm;
                    else if (j === 2) els[j].textContent = (top[idx].accuracy !== undefined ? top[idx].accuracy + '%' : '-');
                    else if (j === 3) els[j].textContent = `${top[idx].minutes || 0} m ${top[idx].seconds || 0} s`;
                }
            } else {
                for (let k = 0; k < els.length; k++) els[k].textContent = 'none';
            }
        });
    } catch (e) { console.error('renderLeaderboard error', e); }
}

/* ---------- Results + Leaderboard helpers ---------- */

function showResultsUI(wpm, accuracy, timeStr) {
    const resultsEl = document.getElementById('results');
    if (resultsEl) resultsEl.style.display = 'block';
    const wpmEl = document.getElementById('wpm');
    const accEl = document.getElementById('accuracy');
    const timeEl = document.getElementById('time');
    if (wpmEl) wpmEl.textContent = wpm;
    if (accEl) accEl.textContent = accuracy + (String(accuracy).includes('%') ? '' : '%');
    if (timeEl) timeEl.textContent = timeStr;
    
    // Update rank badge and emoji
    const wpmNum = parseInt(wpm) || 0;
    const { rank, emoji } = getRankAndEmoji(wpmNum);
    
    const rankBadgeEl = document.getElementById('rank-badge');
    const resultEmojiEl = document.getElementById('result-emoji');
    
    if (rankBadgeEl) {
        rankBadgeEl.textContent = rank;
        rankBadgeEl.className = `rank-badge rank-${getRankClass(wpmNum)}`;
    }
    if (resultEmojiEl) {
        resultEmojiEl.textContent = emoji;
    }
}

/* Get rank and emoji based on WPM */
function getRankAndEmoji(wpm) {
    if (wpm >= 100) return { rank: '🏅 Legend', emoji: '🚀' };
    if (wpm >= 80) return { rank: '⭐ Expert', emoji: '😎' };
    if (wpm >= 60) return { rank: '✓ Advanced', emoji: '😊' };
    if (wpm >= 40) return { rank: '◐ Intermediate', emoji: '😌' };
    return { rank: '● Beginner', emoji: '🙂' };
}

function getRankClass(wpm) {
    if (wpm >= 100) return 'legend';
    if (wpm >= 80) return 'expert';
    if (wpm >= 60) return 'advanced';
    if (wpm >= 40) return 'intermediate';
    return 'beginner';
}

/* Floating results panel: populate and show/hide */
function showResultsPanel(score) {
    try {
        const rp = document.getElementById('results-panel');
        if (!rp) return;
        const w = document.getElementById('rp-wpm');
        const a = document.getElementById('rp-accuracy');
        const t = document.getElementById('rp-time');
        if (w) w.textContent = (score && score.wpm !== undefined) ? `${score.wpm} wpm` : (w.textContent || '0');
        if (a) a.textContent = (score && score.accuracy !== undefined) ? `${score.accuracy}%` : (a.textContent || '0%');
        if (t) t.textContent = score && score.timeStr ? score.timeStr : (t.textContent || '0s');
        // apply visible class for animation and ensure display
        rp.style.display = 'block';
        setTimeout(() => rp.classList && rp.classList.add('visible'), 10);
    } catch (e) { console.error('showResultsPanel error', e); }
}

function hideResultsPanel() {
    try {
        const rp = document.getElementById('results-panel');
        if (!rp) return;
        // remove visible class to animate out then hide after transition
        rp.classList && rp.classList.remove('visible');
        try { if (resultsPanelTimer) { clearTimeout(resultsPanelTimer); resultsPanelTimer = null; } } catch (e) {}
        setTimeout(() => { try { rp.style.display = 'none'; } catch (e) {} }, 300);
    } catch (e) { /* ignore */ }
}

function showToast(text, duration = 3000) {
    try {
        const el = document.getElementById('score-toast');
        if (!el) return;
        el.textContent = text || 'Saved';
        el.classList.add('show');
        el.setAttribute('aria-hidden', 'false');
        try { if (toastTimer) clearTimeout(toastTimer); } catch (e) {}
        toastTimer = setTimeout(() => {
            el.classList.remove('show');
            el.setAttribute('aria-hidden', 'true');
        }, duration);
    } catch (e) { /* ignore */ }
}

/* Bottom persistent results panel: populate and show (remains until closed or reload) */
function showBottomResults(score) {
    try {
        const bp = document.getElementById('bottom-results-panel');
        if (!bp) return;
        const w = document.getElementById('bottom-wpm');
        const a = document.getElementById('bottom-accuracy');
        const t = document.getElementById('bottom-time');
        if (w) w.textContent = (score && score.wpm !== undefined) ? `${score.wpm} wpm` : (w.textContent || '0 wpm');
        if (a) a.textContent = (score && score.accuracy !== undefined) ? `${score.accuracy}%` : (a.textContent || '0%');
        if (t) t.textContent = (score && score.timeStr) ? score.timeStr : (t.textContent || '0s');
        bp.style.display = 'flex';
    } catch (e) { /* ignore */ }
}

function hideBottomResults() {
    try {
        const bp = document.getElementById('bottom-results-panel');
        if (!bp) return;
        bp.style.display = 'none';
    } catch (e) { /* ignore */ }
}

/* Persist scores and keep top-3 for leaderboard UI */
function saveScoreToStorage(score) {
    // score: { wpm, accuracy, minutes, seconds, timeStr, date }
    const ALL_KEY = 'scoresAll';
    let arr = [];
    try { arr = JSON.parse(localStorage.getItem(ALL_KEY)) || []; } catch (e) { arr = []; }
    // ensure required fields
    const toPush = Object.assign({ username: 'Guest', wpm: 0, accuracy: 0, minutes: 0, seconds: 0, timeStr: '', date: new Date().toISOString() }, score);
    arr.push(toPush);
    try { localStorage.setItem(ALL_KEY, JSON.stringify(arr)); } catch(e) { console.error('localStorage set error', e); }

    // create top-3 by wpm
    const top = arr.slice().sort((a, b) => b.wpm - a.wpm).slice(0, 3);
    try { localStorage.setItem('scoresTop', JSON.stringify(top)); } catch(e){ console.error('localStorage set scoresTop failed', e); }
    updateLeaderboardUI(top);
}

/* Write the top-3 into the DOM placeholders */
function escapeHtml(str) {
    if (!str && str !== 0) return '';
    return String(str).replace(/[&<>"'`]/g, function (s) {
        return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;","`":"&#96;"})[s];
    });
}

function updateLeaderboardUI(topArr) {
    try {
        topArr = Array.isArray(topArr) ? topArr : [];
        const listEl = document.getElementById('leaderboard-list');
        const emptyEl = document.getElementById('leaderboard-empty');
        if (listEl && emptyEl) {
            if (!topArr.length) {
                listEl.style.display = 'none';
                emptyEl.style.display = 'block';
                listEl.innerHTML = '';
            } else {
                emptyEl.style.display = 'none';
                listEl.style.display = 'block';
                // build list HTML with emojis and badges
                let html = '';
                html += '<div style="padding: 10px 20px;">';
                html += '<div style="display:grid; grid-template-columns: 50px 40px 1fr 100px 100px; gap:15px; font-weight:600; color:#374151; margin-bottom:10px;">';
                html += '<div>Rank</div><div>😊</div><div>Username</div><div>WPM</div><div>Accuracy</div></div>';
                topArr.forEach((s, idx) => {
                    const { emoji } = getRankAndEmoji(s.wpm || 0);
                    html += '<div style="display:grid; grid-template-columns: 50px 40px 1fr 100px 100px; gap:15px; padding:10px 0; align-items:center; border-top:1px solid rgba(0,0,0,0.04);">';
                    html += `<div style="font-weight:700">${idx + 1}</div>`;
                    html += `<div style="font-size:1.3rem; text-align:center;">${emoji}</div>`;
                    html += `<div style="text-align:left">${escapeHtml(s.username)}</div>`;
                    html += `<div>${escapeHtml(s.wpm)}</div>`;
                    html += `<div>${escapeHtml((s.accuracy !== undefined && s.accuracy !== null) ? s.accuracy + '%' : '-')}</div>`;
                    html += '</div>';
                });
                html += '</div>';
                listEl.innerHTML = html;
            }
        }

        // Backwards compatibility: populate older placeholders on Test page (.leaderboard-first/second/third)
        const classes = ['leaderboard-first', 'leaderboard-second', 'leaderboard-third'];
        classes.forEach((cls, idx) => {
            const els = document.getElementsByClassName(cls);
            if (!els || els.length === 0) return;
            if (topArr[idx]) {
                // first occurrence -> summary with emoji
                const { emoji } = getRankAndEmoji(topArr[idx].wpm || 0);
                els[0].textContent = `${emoji} ${idx + 1}. ${topArr[idx].username} — ${topArr[idx].wpm} wpm`;
                // other occurrences for details
                for (let j = 1; j < els.length; j++) {
                    if (j === 1) els[j].textContent = topArr[idx].wpm;
                    else if (j === 2) els[j].textContent = (topArr[idx].accuracy !== undefined ? topArr[idx].accuracy + '%' : '-');
                    else if (j === 3) els[j].textContent = `${topArr[idx].minutes} m ${topArr[idx].seconds} s`;
                }
            } else {
                // clear
                for (let k = 0; k < els.length; k++) els[k].textContent = 'none';
            }
        });

    } catch (e) {
        console.error('updateLeaderboardUI error', e);
    }
}

/* Clear stored scores (button helper) */
function clearStorage() {
    try {
        localStorage.removeItem('scoresAll');
        localStorage.removeItem('scoresTop');
    } catch (e) { /* ignore */ }
    updateLeaderboardUI([]);
}

/* Public convenience: call this when a test finishes */
window.completeTest = function (wpm, accuracy, totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds - minutes * 60;
    const timeStr = `${minutes} m ${seconds} s`;

    // update UI
    showResultsUI(wpm, accuracy, timeStr);

    // persist and update leaderboard
    const score = {
        wpm: Number(wpm) || 0,
        accuracy: Number(String(accuracy).replace('%', '')) || 0,
        minutes,
        seconds,
        timeStr,
        date: new Date().toISOString(),
    };
    saveScoreToStorage(score);
};

/* Fallback: if existing test logic writes WPM into #wpm, observe it and call completeTest once */
(function attachWpmObserver() {
    const wpmEl = document.getElementById('wpm');
    if (!wpmEl) return;
    const initial = (wpmEl.textContent || '').trim();
    const obs = new MutationObserver(() => {
        const val = (wpmEl.textContent || '').trim();
        if (val && val !== initial && val !== '-' && val !== '0') {
            const w = parseInt(val) || 0;
            const accEl = document.getElementById('accuracy');
            const timeEl = document.getElementById('time');
            const acc = accEl ? (parseInt((accEl.textContent || '').replace('%', '')) || 0) : 0;
            let totalSec = 0;
            const timeText = timeEl ? timeEl.textContent.trim() : '';
            const m = timeText.match(/(\d+)\s*m/);
            const s = timeText.match(/(\d+)\s*s/);
            if (m) totalSec += parseInt(m[1]) * 60;
            if (s) totalSec += parseInt(s[1]);
            if (!m && !s) {
                const num = parseInt(timeText) || 0;
                totalSec = num;
            }
            // call once
            window.completeTest(w, acc, totalSec);
            obs.disconnect();
        }
    });
    obs.observe(wpmEl, { childList: true, characterData: true, subtree: true });
})();

/* On load populate leaderboard from storage (so nav -> leaderboard shows scores) */
document.addEventListener('DOMContentLoaded', function () {
    try {
        const top = JSON.parse(localStorage.getItem('scoresTop')) || [];
        if (top.length) updateLeaderboardUI(top);
    } catch (e) { /* ignore */ }
});

/* Re-initialize typing-related element references when pages change */
function initTypingVars() {
    // these variables are declared earlier in this file; reassign safely
    try {
        main = document.getElementById('main');
        textContainer = document.getElementById('text-container');
        resultsContainer = document.getElementById('results');
        levelSelector = document.getElementById('level-selector');
        wpmText = document.getElementById('wpm');
        accuracyText = document.getElementById('accuracy');
        timeText = document.getElementById('time');
    } catch (e) {
        // ignore if some elements are not present on the current page
    }
}

/* Show/hide SPA pages and keep nav active state in sync */
function showPage(page) {
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(p => {
        p.classList.remove('active');
        p.style.display = 'none';
    });

    const target = document.getElementById(page);
    if (target) {
        target.classList.add('active');
        target.style.display = 'block';
    }

    document.querySelectorAll('.nav-link').forEach(l => {
        if (l.dataset && l.dataset.page === page) l.classList.add('active');
        else l.classList.remove('active');
    });

    // hide nav links on these pages (show navbar on home as requested)
    const hideOn = ['login', 'register'];
    const navMenu = document.querySelector('.nav-menu');
    if (navMenu) {
        navMenu.style.display = hideOn.includes(page) ? 'none' : 'flex';
    }

    // re-query typing UI elements
    initTypingVars();

    if (typeof renderText === 'function') {
        renderText();
    }
    if (typeof resetTest === 'function') {
        resetTest();
    }
}

// Basic route-guard: block access to protected pages unless logged in
const PROTECTED_PAGES = ['dashboard', 'test', 'profile'];
const originalShowPage = showPage;
showPage = function(page) {
    const currentUser = localStorage.getItem('currentUser');
    if (PROTECTED_PAGES.includes(page) && !currentUser) {
        // redirect to login and show a message
        originalShowPage('login');
        const loginErr = document.getElementById('login-error');
        if (loginErr) { loginErr.textContent = 'Please login to access that page.'; loginErr.style.display = 'block'; }
        return;
    }
    originalShowPage(page);
    // After navigation, update auth-related UI and home auth visibility
    if (typeof updateAuthUI === 'function') updateAuthUI();
    // hide home auth buttons when logged in
    const homeAuth = document.getElementById('home-auth');
    if (homeAuth) {
        homeAuth.style.display = currentUser ? 'none' : 'block';
    }
    // Hide logout button on the home page specifically
    const navLogout = document.getElementById('nav-logout-btn');
    if (navLogout) {
        navLogout.style.display = (page === 'home') ? 'none' : 'inline-block';
    }
    // If showing profile, populate details
    if (page === 'profile') populateProfile();
    // Re-attach level button listeners for typing pages
    setTimeout(() => attachLevelButtonListeners(), 50);

    // If showing leaderboard page, render the leaderboard from storage
    if (page === 'leaderboard' && typeof renderLeaderboard === 'function') renderLeaderboard();
};

/* Helper to display transient success messages for auth */
function showAuthSuccess(id, text) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.style.display = 'block';
    setTimeout(() => { el.style.display = 'none'; }, 3000);
}

function populateProfile() {
    const currentUser = localStorage.getItem('currentUser');
    const nameEl = document.getElementById('profile-name');
    const identEl = document.getElementById('profile-identifier');
    const joinedEl = document.getElementById('profile-joined');
    const statusEl = document.getElementById('profile-status');
    const wpmEl = document.getElementById('profile-wpm');
    const accEl = document.getElementById('profile-accuracy');
    const testsEl = document.getElementById('profile-tests');

    if (!currentUser) {
        if (nameEl) nameEl.textContent = 'Guest User';
        if (identEl) identEl.textContent = 'guest@typingtest.com';
        if (joinedEl) joinedEl.textContent = '—';
        if (statusEl) statusEl.textContent = '—';
        if (wpmEl) wpmEl.textContent = '--';
        if (accEl) accEl.textContent = '--';
        if (testsEl) testsEl.textContent = '0';
        return;
    }

    // Load stored users to find created date if available
    let user = null;
    try { user = (JSON.parse(localStorage.getItem('users')||'[]')).find(u=>u.username===currentUser); } catch(e){ user = null; }

    if (nameEl) nameEl.textContent = currentUser;
    if (identEl) identEl.textContent = `${currentUser}@typingtest.local`;
    if (joinedEl) joinedEl.textContent = (user && user.created) ? new Date(user.created).toLocaleDateString() : '—';
    if (statusEl) statusEl.textContent = 'Active';

    // Basic stats from stored scores
    let allScores = [];
    try { allScores = JSON.parse(localStorage.getItem('scoresAll')||'[]'); } catch(e) { allScores = []; }
    const userScores = allScores.filter(s => s.username && s.username === currentUser);
    // Compute per-user stats if available
    if (userScores && userScores.length > 0) {
        const total = userScores.length;
        const sumWpm = userScores.reduce((sum, it) => sum + (Number(it.wpm) || 0), 0);
        const sumAcc = userScores.reduce((sum, it) => sum + (Number(it.accuracy) || 0), 0);
        const avgWpm = Math.round(sumWpm / total) || 0;
        const avgAcc = Math.round(sumAcc / total) || 0;
        const best = userScores.reduce((m, it) => (Number(it.wpm) > m ? Number(it.wpm) : m), 0);
        if (wpmEl) wpmEl.textContent = String(avgWpm);
        if (accEl) accEl.textContent = `${avgAcc}%`;
        if (testsEl) testsEl.textContent = String(total);
        // optionally show best somewhere; re-use profile-wpm as average and show best in status
        if (statusEl) statusEl.textContent = `Active — Best ${best} wpm`;
    } else {
        // Fallback to global stats if no per-user scores
        let top = JSON.parse(localStorage.getItem('scoresTop')||'[]');
        if (!Array.isArray(top)) top = [];
        if (wpmEl) wpmEl.textContent = top.length ? String(top[0].wpm) : '--';
        if (accEl) accEl.textContent = top.length ? `${top[0].accuracy}%` : '--';
        if (testsEl) testsEl.textContent = (allScores && allScores.length) ? String(allScores.length) : '0';
        if (statusEl) statusEl.textContent = 'Active';
    }
}

/* Wire nav links (prevents relying on inline onclick only) and set initial page */
document.addEventListener('DOMContentLoaded', function () {
    // Attach SPA handlers to nav-links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function (e) {
            // prevent default anchor navigation (we use SPA switching)
            e.preventDefault();
            const page = this.dataset && this.dataset.page;
            if (page) showPage(page);
        });
    });

    // Also ensure logo clicks work
    const logo = document.querySelector('.navbar-logo');
    if (logo) {
        logo.addEventListener('click', function (e) {
            e.preventDefault();
            showPage('home');
        });
    }

    // initialize typing element refs and show default page
    initTypingVars();

    // Determine initial page: preserve previous selection via localStorage or default to 'home'
    const saved = localStorage.getItem('activePage');
    const initial = saved || 'home';
    showPage(initial);

    // Check if user is retaking the test at a specific level
    const retakeLevel = localStorage.getItem('retakeLevel');
    if (retakeLevel && initial === 'dashboard') {
        // Auto-select the retake level after a short delay to ensure DOM is ready
        setTimeout(() => {
            selectLevel(parseInt(retakeLevel));
            localStorage.removeItem('retakeLevel'); // clear so it doesn't persist
        }, 100);
    }

    // remember page on navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function () {
            const p = this.dataset && this.dataset.page;
            if (p) localStorage.setItem('activePage', p);
        });
    });

    /* ---------- Simple auth handlers (register + login) ---------- */
    function loadUsers() {
        try { return JSON.parse(localStorage.getItem('users') || '[]'); } catch (e) { return []; }
    }
    function saveUsers(u) { try { localStorage.setItem('users', JSON.stringify(u)); } catch(e) { /* ignore */ } }

    const regForm = document.getElementById('register-form');
    if (regForm) {
        console.log('Auth: register form found', regForm);
        regForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const username = (document.getElementById('reg-username').value || '').trim();
            const pass = (document.getElementById('reg-password').value || '');
            const pass2 = (document.getElementById('reg-password-confirm').value || '');
            const err = document.getElementById('register-error');
            if (err) err.style.display = 'none';

            if (!username || !pass || !pass2) {
                if (err) { err.textContent = 'Please fill all fields'; err.style.display = 'block'; }
                return;
            }
            if (pass !== pass2) {
                if (err) { err.textContent = 'Passwords do not match'; err.style.display = 'block'; }
                return;
            }

            const users = loadUsers();
            if (users.find(u => u.username && u.username.toLowerCase() === username.toLowerCase())) {
                if (err) { err.textContent = 'Username already registered'; err.style.display = 'block'; }
                return;
            }

            users.push({ username: username, password: pass, created: new Date().toISOString() });
            saveUsers(users);
            localStorage.setItem('currentUser', username);
            if (typeof updateAuthUI === 'function') updateAuthUI();
            // show success message briefly
            showAuthSuccess('register-success', 'Account created — logged in');
            const rerr = document.getElementById('register-error'); if (rerr) rerr.style.display = 'none';
            showPage('dashboard');
        });
        // Fallback: ensure the create-account button will submit even if default submit is blocked
        try {
            const regBtn = regForm.querySelector('button[type="submit"]');
            if (regBtn && typeof regForm.requestSubmit === 'function') {
                regBtn.addEventListener('click', function (ev) { ev.preventDefault(); regForm.requestSubmit(); });
            } else if (regBtn) {
                regBtn.addEventListener('click', function (ev) { ev.preventDefault(); regForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
            }
        } catch (e) { /* ignore fallback errors */ }
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        console.log('Auth: login form found', loginForm);
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const username = (document.getElementById('login-username').value || '').trim();
            const pass = (document.getElementById('login-password').value || '');
            const err = document.getElementById('login-error');
            if (err) err.style.display = 'none';

            console.log('Auth: login submit', { username });

            if (!username || !pass) {
                if (err) { err.textContent = 'Please fill all fields'; err.style.display = 'block'; }
                return;
            }

            const users = loadUsers();
            const user = users.find(u => u.username && u.username.toLowerCase() === username.toLowerCase() && u.password === pass);
            if (!user) {
                if (err) { err.textContent = 'Invalid username or password'; err.style.display = 'block'; }
                return;
            }

            localStorage.setItem('currentUser', user.username);
            if (typeof updateAuthUI === 'function') updateAuthUI();
            showAuthSuccess('login-success', 'Login successful');
            if (err) err.style.display = 'none';
            showPage('dashboard');
        });
        // Fallback: ensure the login button triggers the submit handler
        try {
            const loginBtn = loginForm.querySelector('button[type="submit"]');
            if (loginBtn && typeof loginForm.requestSubmit === 'function') {
                loginBtn.addEventListener('click', function (ev) { ev.preventDefault(); loginForm.requestSubmit(); });
            } else if (loginBtn) {
                loginBtn.addEventListener('click', function (ev) { ev.preventDefault(); loginForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
            }
        } catch (e) { /* ignore fallback errors */ }
    }
});

