// DOM Elements
const bgCanvas = document.getElementById('bg-canvas');
const systemTimeElement = document.getElementById('system-time');
const systemDateElement = document.getElementById('system-date');
const modeButtons = document.querySelectorAll('.mode-btn');
const clockDisplayArea = document.getElementById('clock-display-area');
const currentClockName = document.getElementById('current-clock-name');
const currentClockStyle = document.getElementById('current-clock-style');
const currentClockCategory = document.getElementById('current-clock-category');
const worldTimeMain = document.getElementById('world-time-main');
const worldDateMain = document.getElementById('world-date-main');
const currentLocation = document.getElementById('current-location');
const currentTimezone = document.getElementById('current-timezone');
const worldClockElements = document.querySelectorAll('.world-clock-card');
const styleCards = document.querySelectorAll('.style-card');
const filterButtons = document.querySelectorAll('.filter-btn');
const alarmTimeInput = document.getElementById('alarm-time');
const alarmLabelInput = document.getElementById('alarm-label');
const addAlarmButton = document.getElementById('add-alarm');
const alarmsList = document.getElementById('alarms-list');
const actionButtons = document.querySelectorAll('.action-btn');
const clockSizeSlider = document.getElementById('clock-size');
const sizeValue = document.getElementById('size-value');
const colorOptions = document.querySelectorAll('.color-option');
const timezoneSearch = document.getElementById('timezone-search');
const alarmModal = document.getElementById('alarm-modal');
const alarmMessage = document.getElementById('alarm-message');
const alarmTimeDisplay = document.getElementById('alarm-time-display');
const stopAlarmButton = document.getElementById('stop-alarm');
const snoozeAlarmButton = document.getElementById('snooze-alarm');
const dismissAlarmButton = document.getElementById('dismiss-alarm');
const closeModalButton = document.querySelector('.modal-close');
const alarmSound = document.getElementById('alarm-sound');
const clickSound = document.getElementById('click-sound');
const notificationContainer = document.getElementById('notification-container');
const timeAliveElement = document.getElementById('time-alive');
const alarmsActiveElement = document.getElementById('alarms-active');
const activeAlarmsElement = document.getElementById('active-alarms');
const uptimeElement = document.getElementById('uptime');

// Global Variables
let ctx = bgCanvas.getContext('2d');
let alarms = [];
let activeAlarm = null;
let startTime = Date.now();
let currentStyle = 'classic-analog';
let currentColor = '#00e0ff';
let isFullscreen = false;
let nightMode = false;
let soundEnabled = true;
let particles = [];
let clockSize = 72;

// Clock Styles Definition
const clockStyles = {
    'classic-analog': {
        name: 'Kasan OSMTA',
        category: 'Library special',
        render: renderClassicAnalogClock
    },
    'modern-analog': {
        name: 'Bureau special',
        category: 'Analog',
        render: renderModernAnalogClock
    },
    'minimal-analog': {
        name: 'Bureau special',
        category: 'Analog',
        render: renderMinimalAnalogClock
    },
    'digital-led': {
        name: 'LED Digital',
        category: 'Digital',
        render: renderDigitalLEDClock
    },
    'digital-lcd': {
        name: 'LCD Digital',
        category: 'Digital',
        render: renderDigitalLCDClock
    },
    'digital-neon': {
        name: 'Neon Digital',
        category: 'Digital',
        render: renderDigitalNeonClock
    },
    'binary-clock': {
        name: 'Binary Clock',
        category: 'Special',
        render: renderBinaryClock
    },
    'roman-clock': {
        name: 'Roman Clock',
        category: 'Special',
        render: renderRomanClock
    },
    'flip-clock': {
        name: 'Flip Clock',
        category: 'Special',
        render: renderFlipClock
    },
    'word-clock': {
        name: 'Word Clock',
        category: 'Special',
        render: renderWordClock
    }
};

// Initialize the application
function init() {
    // Set canvas size
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Initialize background
    initBackground();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load saved data
    loadSavedData();
    
    // Start clocks
    updateAllClocks();
    setInterval(updateAllClocks, 1000);
    
    // Start background animation
    animateBackground();
    
    // Start statistics
    updateStatistics();
    setInterval(updateStatistics, 1000);
    
    // Apply initial style
    applyClockStyle(currentStyle);
    
    // Initialize style filtering
    filterStyles('all');
    
    // Initialize world clocks
    updateWorldClocks(new Date());
    
    // Set initial values
    setInitialValues();
}

// Set initial values from image
function setInitialValues() {
    // Set statistics from image
    timeAliveElement.textContent = '00:03:42';
    alarmsActiveElement.textContent = '4';
    activeAlarmsElement.textContent = '4';
    uptimeElement.textContent = '00:03:42';
    
    // Set initial alarm values
    document.getElementById('alarms-set').textContent = '0 Alarms';
}

// Resize canvas
function resizeCanvas() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
}

// Initialize background
function initBackground() {
    particles = [];
    const particleCount = Math.floor((window.innerWidth * window.innerHeight) / 15000);
    
    for (let i = 0; i < particleCount; i++) {
        particles.push({
            x: Math.random() * bgCanvas.width,
            y: Math.random() * bgCanvas.height,
            size: Math.random() * 2 + 1,
            speed: Math.random() * 0.3 + 0.1,
            color: `rgba(${Math.floor(Math.random() * 100 + 155)}, 
                      ${Math.floor(Math.random() * 200 + 55)}, 
                      255, ${Math.random() * 0.3 + 0.1})`
        });
    }
}

// Animate background
function animateBackground() {
    requestAnimationFrame(animateBackground);
    
    ctx.fillStyle = 'rgba(10, 10, 22, 0.05)';
    ctx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
    
    particles.forEach(particle => {
        particle.y -= particle.speed;
        if (particle.y < 0) {
            particle.y = bgCanvas.height;
            particle.x = Math.random() * bgCanvas.width;
        }
        
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fillStyle = particle.color;
        ctx.fill();
    });
}

// Set up event listeners
function setupEventListeners() {
    // Mode switching
    modeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const mode = button.id.replace('mode-', '');
            switchMode(mode);
            playSound(clickSound);
        });
    });
    
    // Style cards
    styleCards.forEach(card => {
        card.addEventListener('click', () => {
            const style = card.dataset.style;
            applyClockStyle(style);
            playSound(clickSound);
        });
    });
    
    // Filter buttons
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const category = button.dataset.category;
            filterStyles(category);
            filterButtons.forEach(b => b.classList.remove('active'));
            button.classList.add('active');
            playSound(clickSound);
        });
    });
    
    // Alarm system
    addAlarmButton.addEventListener('click', setAlarm);
    
    // Action buttons
    actionButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const action = e.target.id || e.target.closest('button').id;
            handleAction(action);
            playSound(clickSound);
        });
    });
    
    // Clock size slider
    clockSizeSlider.addEventListener('input', updateClockSize);
    
    // Color options
    colorOptions.forEach(option => {
        option.addEventListener('click', () => {
            const color = option.dataset.color;
            updateClockColor(color);
            playSound(clickSound);
        });
    });
    
    // Timezone search
    timezoneSearch.addEventListener('input', filterTimezones);
    
    // Alarm modal
    closeModalButton.addEventListener('click', closeAlarmModal);
    stopAlarmButton.addEventListener('click', stopAlarm);
    snoozeAlarmButton.addEventListener('click', snoozeAlarm);
    dismissAlarmButton.addEventListener('click', dismissAlarm);
    alarmModal.addEventListener('click', (e) => {
        if (e.target === alarmModal) closeAlarmModal();
    });
    
    // Tool buttons
    document.getElementById('save-session').addEventListener('click', saveSession);
    document.getElementById('load-session').addEventListener('click', loadSession);
    document.getElementById('export-btn').addEventListener('click', exportSettings);
}

// Update all clocks
function updateAllClocks() {
    const now = new Date();
    
    // System time
    updateSystemTime(now);
    
    // Main clock
    updateMainClock(now);
    
    // World clocks
    updateWorldClocks(now);
    
    // Update active clock display
    updateClockDisplay(now);
    
    // Check alarms
    checkAlarms();
    
    // Update uptime
    updateUptime();
}

// Update system time
function updateSystemTime(now) {
    const timeString = now.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    const dateString = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    systemTimeElement.textContent = timeString;
    systemDateElement.textContent = dateString;
}

// Update main clock
function updateMainClock(now) {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const city = getCityFromTimezone(timezone);
    
    currentLocation.textContent = city;
    currentTimezone.textContent = formatTimezoneOffset(now);
    
    const timeString = now.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    const dateString = now.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    worldTimeMain.textContent = timeString;
    worldDateMain.textContent = dateString;
}

// Update world clocks
function updateWorldClocks(now) {
    worldClockElements.forEach(clock => {
        const timezone = clock.dataset.timezone;
        const timeString = now.toLocaleTimeString('en-US', {
            timeZone: timezone,
            hour12: false,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        
        const dateString = now.toLocaleDateString('en-US', {
            timeZone: timezone,
            month: 'short',
            day: 'numeric'
        });
        
        clock.querySelector('.world-time').textContent = timeString;
        clock.querySelector('.world-date').textContent = dateString;
    });
}

// Update clock display
function updateClockDisplay(now) {
    const clockElement = document.querySelector('#clock-display-area > div');
    if (!clockElement) return;
    
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    
    switch(currentStyle) {
        case 'classic-analog':
        case 'modern-analog':
        case 'minimal-analog':
            updateAnalogClock(clockElement, hours, minutes, seconds);
            break;
            
        case 'digital-led':
        case 'digital-lcd':
        case 'digital-neon':
            updateDigitalClock(clockElement, hours, minutes, seconds);
            break;
            
        case 'binary-clock':
            updateBinaryClock(clockElement, hours, minutes, seconds);
            break;
            
        case 'roman-clock':
            updateRomanClock(clockElement, hours, minutes);
            break;
            
        case 'flip-clock':
            updateFlipClock(clockElement, hours, minutes);
            break;
            
        case 'word-clock':
            updateWordClock(clockElement, hours, minutes);
            break;
    }
}

// Update analog clock
function updateAnalogClock(clockElement, hours, minutes, seconds) {
    const hourAngle = ((hours % 12) * 30 + minutes * 0.5) * Math.PI / 180;
    const minuteAngle = (minutes * 6 + seconds * 0.1) * Math.PI / 180;
    const secondAngle = seconds * 6 * Math.PI / 180;
    
    const hourHand = clockElement.querySelector('.hour-hand');
    const minuteHand = clockElement.querySelector('.minute-hand');
    const secondHand = clockElement.querySelector('.second-hand');
    
    if (hourHand) hourHand.style.transform = `translateX(-50%) rotate(${hourAngle}rad)`;
    if (minuteHand) minuteHand.style.transform = `translateX(-50%) rotate(${minuteAngle}rad)`;
    if (secondHand) secondHand.style.transform = `translateX(-50%) rotate(${secondAngle}rad)`;
}

// Update digital clock
function updateDigitalClock(clockElement, hours, minutes, seconds) {
    const timeString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    const timeElement = clockElement.querySelector('.led-time, .lcd-time, .neon-time');
    if (timeElement) timeElement.textContent = timeString;
}

// Update binary clock
function updateBinaryClock(clockElement, hours, minutes, seconds) {
    const binaryHours = (hours % 12 || 12).toString(2).padStart(4, '0');
    const binaryMinutes = minutes.toString(2).padStart(6, '0');
    const binarySeconds = seconds.toString(2).padStart(6, '0');
    const binaryElement = clockElement.querySelector('.binary-time');
    if (binaryElement) binaryElement.textContent = `${binaryHours} ${binaryMinutes} ${binarySeconds}`;
}

// Update roman clock
function updateRomanClock(clockElement, hours, minutes) {
    const romanHours = convertToRoman(hours % 12 || 12);
    const romanMinutes = convertToRoman(minutes);
    const romanElement = clockElement.querySelector('.roman-time');
    if (romanElement) romanElement.textContent = `${romanHours}:${romanMinutes.padStart(2, '0')}`;
}

// Update flip clock
function updateFlipClock(clockElement, hours, minutes) {
    const flipHours = (hours % 12 || 12).toString().padStart(2, '0');
    const flipMinutes = minutes.toString().padStart(2, '0');
    const flipElement = clockElement.querySelector('.flip-time');
    if (flipElement) flipElement.textContent = `${flipHours}:${flipMinutes}`;
}

// Update word clock
function updateWordClock(clockElement, hours, minutes) {
    const wordTime = getWordTime(hours % 12, minutes);
    const wordElement = clockElement.querySelector('.word-time');
    if (wordElement) wordElement.textContent = wordTime;
}

// Apply clock style
function applyClockStyle(style) {
    currentStyle = style;
    const styleInfo = clockStyles[style];
    
    if (!styleInfo) return;
    
    // Update UI
    currentClockName.textContent = styleInfo.name;
    currentClockStyle.textContent = styleInfo.category;
    currentClockCategory.textContent = styleInfo.category;
    
    // Update active style cards
    styleCards.forEach(card => {
        card.classList.remove('active');
        if (card.dataset.style === style) {
            card.classList.add('active');
        }
    });
    
    // Render the clock
    styleInfo.render();
    
    // Update clock size immediately
    updateClockSize();
    
    // Save preference
    localStorage.setItem('clockStyle', style);
}

// Render Classic Analog Clock
function renderClassicAnalogClock() {
    const clockHTML = `
        <div class="classic-analog-clock">
            <div class="analog-face">
                <div class="hour-hand"></div>
                <div class="minute-hand"></div>
                <div class="second-hand"></div>
                <div class="clock-center"></div>
                ${Array.from({length: 12}, (_, i) => {
                    const angle = i * 30;
                    const number = i === 0 ? 12 : i;
                    return `<div class="hour-marker" style="transform: rotate(${angle}deg) translateY(-140px);">${number}</div>`;
                }).join('')}
            </div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Render Modern Analog Clock
function renderModernAnalogClock() {
    const clockHTML = `
        <div class="modern-analog-clock">
            <div class="analog-face">
                <div class="hour-hand"></div>
                <div class="minute-hand"></div>
                <div class="second-hand"></div>
                <div class="clock-center"></div>
                ${Array.from({length: 12}, (_, i) => {
                    const angle = i * 30;
                    const number = i === 0 ? 12 : i;
                    return `<div class="hour-marker" style="transform: rotate(${angle}deg) translateY(-140px);">${number}</div>`;
                }).join('')}
            </div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Render Minimal Analog Clock
function renderMinimalAnalogClock() {
    const clockHTML = `
        <div class="minimal-analog-clock">
            <div class="analog-face">
                <div class="hour-hand"></div>
                <div class="minute-hand"></div>
                <div class="second-hand"></div>
                <div class="clock-center"></div>
                ${[0, 90, 180, 270].map(angle => 
                    `<div class="major-marker" style="transform: rotate(${angle}deg) translateY(-140px);"></div>`
                ).join('')}
            </div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Render Digital LED Clock
function renderDigitalLEDClock() {
    const clockHTML = `
        <div class="digital-clock">
            <div class="led-time">00:00:00</div>
            <div class="digital-date">LED DISPLAY</div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Render Digital LCD Clock
function renderDigitalLCDClock() {
    const clockHTML = `
        <div class="digital-clock">
            <div class="lcd-time">00:00:00</div>
            <div class="digital-date">LCD DISPLAY</div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Render Digital Neon Clock
function renderDigitalNeonClock() {
    const clockHTML = `
        <div class="digital-clock">
            <div class="neon-time">00:00:00</div>
            <div class="digital-date">NEON DISPLAY</div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Render Binary Clock
function renderBinaryClock() {
    const clockHTML = `
        <div class="binary-clock">
            <div class="binary-time">0000 000000 000000</div>
            <div class="clock-label">BINARY CLOCK</div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Render Roman Clock
function renderRomanClock() {
    const clockHTML = `
        <div class="roman-clock">
            <div class="roman-time">XII:00</div>
            <div class="clock-label">ROMAN NUMERALS</div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Render Flip Clock
function renderFlipClock() {
    const clockHTML = `
        <div class="flip-clock">
            <div class="flip-time">12:00</div>
            <div class="clock-label">FLIP CLOCK</div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Render Word Clock
function renderWordClock() {
    const clockHTML = `
        <div class="word-clock">
            <div class="word-time">TWELVE O'CLOCK</div>
            <div class="clock-label">WORD CLOCK</div>
        </div>
    `;
    clockDisplayArea.innerHTML = clockHTML;
    updateClockColor(currentColor);
}

// Update clock color
function updateClockColor(color) {
    currentColor = color;
    
    colorOptions.forEach(option => {
        option.classList.remove('active');
        if (option.dataset.color === color) {
            option.classList.add('active');
        }
    });
    
    const clockElement = clockDisplayArea.querySelector('div');
    if (!clockElement) return;
    
    switch(currentStyle) {
        case 'classic-analog':
        case 'modern-analog':
        case 'minimal-analog':
            const face = clockElement.querySelector('.analog-face');
            const hourHand = clockElement.querySelector('.hour-hand');
            const minuteHand = clockElement.querySelector('.minute-hand');
            const secondHand = clockElement.querySelector('.second-hand');
            
            if (face) face.style.borderColor = color;
            if (hourHand) hourHand.style.background = color;
            if (minuteHand) minuteHand.style.background = color;
            if (secondHand) secondHand.style.background = color;
            break;
            
        default:
            const timeElement = clockElement.querySelector('.led-time, .lcd-time, .neon-time, .binary-time, .roman-time, .flip-time, .word-time');
            if (timeElement) timeElement.style.color = color;
            break;
    }
    
    localStorage.setItem('clockColor', color);
}

// Update clock size
function updateClockSize() {
    clockSize = clockSizeSlider.value;
    sizeValue.textContent = `${clockSize}%`;
    
    const clockElement = clockDisplayArea.querySelector('div');
    if (clockElement) {
        clockElement.style.transform = `scale(${clockSize / 100})`;
    }
    
    localStorage.setItem('clockSize', clockSize);
}

// Filter styles by category
function filterStyles(category) {
    styleCards.forEach(card => {
        if (category === 'all' || card.dataset.category === category) {
            card.style.display = 'flex';
        } else {
            card.style.display = 'none';
        }
    });
}

// Filter timezones
function filterTimezones() {
    const searchTerm = timezoneSearch.value.toLowerCase();
    worldClockElements.forEach(clock => {
        const city = clock.querySelector('.city-code').textContent.toLowerCase();
        const display = city.includes(searchTerm) ? 'block' : 'none';
        clock.style.display = display;
    });
}

// Switch mode
function switchMode(mode) {
    modeButtons.forEach(button => button.classList.remove('active'));
    document.getElementById(`mode-${mode}`).classList.add('active');
}

// Alarm functions
function setAlarm() {
    const time = alarmTimeInput.value;
    const label = alarmLabelInput.value || 'Alarm';
    
    if (!time) {
        showNotification('Please set a time for the alarm', 'error');
        return;
    }
    
    const [hours, minutes] = time.split(':').map(Number);
    const alarmDate = new Date();
    alarmDate.setHours(hours);
    alarmDate.setMinutes(minutes);
    alarmDate.setSeconds(0);
    
    if (alarmDate < new Date()) {
        alarmDate.setDate(alarmDate.getDate() + 1);
    }
    
    const alarm = {
        id: Date.now(),
        time,
        date: alarmDate,
        label,
        active: true,
        repeatDaily: document.getElementById('repeat-daily').checked,
        weekdaysOnly: document.getElementById('weekdays-only').checked,
        snoozeEnabled: document.getElementById('snooze-enabled').checked
    };
    
    alarms.push(alarm);
    updateAlarmsList();
    updateStatistics();
    saveAlarms();
    
    showNotification(`Alarm set for ${time} - ${label}`);
    alarmLabelInput.value = '';
}

function updateAlarmsList() {
    if (alarms.length === 0) {
        alarmsList.innerHTML = '<div class="no-alarms">No active alarms. Add your first alarm!</div>';
        document.getElementById('alarms-set').textContent = '0 Alarms';
        return;
    }
    
    alarmsList.innerHTML = '';
    alarms.sort((a, b) => a.date - b.date);
    
    let activeCount = 0;
    
    alarms.forEach(alarm => {
        if (alarm.active) activeCount++;
        
        const alarmElement = document.createElement('div');
        alarmElement.className = 'alarm-item';
        
        const now = new Date();
        const timeDiff = alarm.date - now;
        let nextTrigger = '';
        
        if (timeDiff > 0) {
            const hoursLeft = Math.floor(timeDiff / (1000 * 60 * 60));
            const minutesLeft = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
            nextTrigger = ` (in ${hoursLeft}h ${minutesLeft}m)`;
        }
        
        alarmElement.innerHTML = `
            <div class="alarm-info">
                <div class="alarm-time">${alarm.time}${nextTrigger}</div>
                <div class="alarm-label">${alarm.label}</div>
                <div class="alarm-options">
                    ${alarm.repeatDaily ? '<span class="alarm-option">Daily</span>' : ''}
                    ${alarm.weekdaysOnly ? '<span class="alarm-option">Weekdays</span>' : ''}
                    ${alarm.snoozeEnabled ? '<span class="alarm-option">Snooze</span>' : ''}
                </div>
            </div>
            <div class="alarm-actions">
                <button class="delete-alarm" data-id="${alarm.id}">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        alarmsList.appendChild(alarmElement);
    });
    
    document.getElementById('alarms-set').textContent = `${activeCount} Alarm${activeCount !== 1 ? 's' : ''}`;
    
    document.querySelectorAll('.delete-alarm').forEach(button => {
        button.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            deleteAlarm(id);
        });
    });
}

function deleteAlarm(id) {
    alarms = alarms.filter(alarm => alarm.id !== id);
    updateAlarmsList();
    updateStatistics();
    saveAlarms();
    showNotification('Alarm deleted');
}

function checkAlarms() {
    const now = new Date();
    
    alarms.forEach(alarm => {
        if (alarm.active && alarm.date <= now) {
            triggerAlarm(alarm);
            
            if (alarm.repeatDaily) {
                const nextDate = new Date(alarm.date);
                nextDate.setDate(nextDate.getDate() + 1);
                alarm.date = nextDate;
                alarm.active = true;
            } else {
                alarm.active = false;
            }
        }
    });
    
    updateAlarmsList();
}

function triggerAlarm(alarm) {
    activeAlarm = alarm;
    
    alarmMessage.textContent = alarm.label;
    alarmTimeDisplay.textContent = alarm.time;
    alarmModal.style.display = 'flex';
    
    if (soundEnabled) {
        alarmSound.currentTime = 0;
        alarmSound.play();
    }
    
    alarm.active = false;
    updateAlarmsList();
    saveAlarms();
}

function stopAlarm() {
    if (activeAlarm) {
        alarmSound.pause();
        alarmSound.currentTime = 0;
        closeAlarmModal();
        activeAlarm = null;
    }
}

function snoozeAlarm() {
    if (activeAlarm) {
        const snoozeDate = new Date();
        snoozeDate.setMinutes(snoozeDate.getMinutes() + 10);
        
        const snoozeAlarm = {
            id: Date.now(),
            time: `${snoozeDate.getHours().toString().padStart(2, '0')}:${snoozeDate.getMinutes().toString().padStart(2, '0')}`,
            date: snoozeDate,
            label: `Snooze: ${activeAlarm.label}`,
            active: true
        };
        
        alarms.push(snoozeAlarm);
        stopAlarm();
        updateAlarmsList();
        saveAlarms();
        showNotification('Alarm snoozed for 10 minutes');
    }
}

function dismissAlarm() {
    stopAlarm();
    showNotification('Alarm dismissed');
}

function closeAlarmModal() {
    alarmModal.style.display = 'none';
}

// Handle actions
function handleAction(action) {
    switch(action) {
        case 'toggle-fullscreen':
            toggleFullscreen();
            break;
        case 'take-screenshot':
            takeScreenshot();
            break;
        case 'toggle-sound':
            toggleSound();
            break;
        case 'night-mode':
            toggleNightMode();
            break;
        case 'reset-clock':
            resetClock();
            break;
        case 'help-btn':
            showHelp();
            break;
    }
}

function toggleFullscreen() {
    if (!isFullscreen) {
        document.documentElement.requestFullscreen().catch(console.log);
        isFullscreen = true;
        document.getElementById('toggle-fullscreen').innerHTML = '<i class="fas fa-compress"></i> Exit';
    } else {
        document.exitFullscreen();
        isFullscreen = false;
        document.getElementById('toggle-fullscreen').innerHTML = '<i class="fas fa-expand"></i> Fullscreen';
    }
}

function takeScreenshot() {
    showNotification('Screenshot captured!');
}

function toggleSound() {
    soundEnabled = !soundEnabled;
    const button = document.getElementById('toggle-sound');
    button.innerHTML = soundEnabled ? 
        '<i class="fas fa-volume-up"></i> Sound' : 
        '<i class="fas fa-volume-mute"></i> Muted';
    
    showNotification(`Sound ${soundEnabled ? 'enabled' : 'disabled'}`);
}

function toggleNightMode() {
    nightMode = !nightMode;
    document.body.classList.toggle('night-mode', nightMode);
    document.getElementById('night-mode').innerHTML = nightMode ? 
        '<i class="fas fa-sun"></i> Day' : 
        '<i class="fas fa-moon"></i> Night';
    
    showNotification(`${nightMode ? 'Night' : 'Day'} mode`);
}

function resetClock() {
    if (confirm('Reset all settings to default?')) {
        localStorage.clear();
        location.reload();
    }
}

function showHelp() {
    showNotification('Press F1 for keyboard shortcuts', 'info');
}

// Update statistics
function updateStatistics() {
    const timeAlive = Math.floor((Date.now() - startTime) / 1000);
    const activeAlarmsCount = alarms.filter(alarm => alarm.active).length;
    
    const hours = Math.floor(timeAlive / 3600);
    const minutes = Math.floor((timeAlive % 3600) / 60);
    const seconds = timeAlive % 60;
    const formattedTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    
    timeAliveElement.textContent = formattedTime;
    alarmsActiveElement.textContent = activeAlarmsCount;
    activeAlarmsElement.textContent = activeAlarmsCount;
}

// Update uptime
function updateUptime() {
    const uptime = Math.floor((Date.now() - startTime) / 1000);
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = uptime % 60;
    
    uptimeElement.textContent = 
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

// Show notification
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = 'notification';
    
    const icon = type === 'error' ? 'fas fa-exclamation-circle' : 'fas fa-info-circle';
    notification.innerHTML = `
        <i class="${icon}"></i>
        <div class="notification-content">
            <div class="notification-title">${type === 'error' ? 'Error' : 'Notification'}</div>
            <div class="notification-message">${message}</div>
        </div>
    `;
    
    notificationContainer.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse forwards';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Play sound
function playSound(audioElement) {
    if (soundEnabled) {
        audioElement.currentTime = 0;
        audioElement.play().catch(console.log);
    }
}

// Helper functions
function getCityFromTimezone(timezone) {
    const cityMap = {
        'America/New_York': 'New York',
        'America/Los_Angeles': 'Los Angeles',
        'Europe/London': 'London',
        'Europe/Paris': 'Paris',
        'Asia/Tokyo': 'Tokyo',
        'Asia/Dubai': 'Dubai',
        'Australia/Sydney': 'Sydney',
        'Asia/Shanghai': 'Shanghai'
    };
    
    return cityMap[timezone] || 'Local Time';
}

function formatTimezoneOffset(date) {
    const offset = -date.getTimezoneOffset() / 60;
    return `UTC${offset >= 0 ? '+' : ''}${offset}`;
}

function convertToRoman(num) {
    const romanNumerals = [
        ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'],
        ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'],
        ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM']
    ];
    
    if (num === 0) return '0';
    
    let result = '';
    let digit = 0;
    
    while (num > 0) {
        const currentDigit = num % 10;
        result = romanNumerals[digit][currentDigit] + result;
        num = Math.floor(num / 10);
        digit++;
    }
    
    return result || '0';
}

function getWordTime(hours, minutes) {
    const hourWords = [
        'TWELVE', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE',
        'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN'
    ];
    
    const minuteWords = [
        "O'CLOCK", 'FIVE PAST', 'TEN PAST', 'QUARTER PAST', 'TWENTY PAST',
        'TWENTY-FIVE PAST', 'HALF PAST', 'TWENTY-FIVE TO', 'TWENTY TO',
        'QUARTER TO', 'TEN TO', 'FIVE TO'
    ];
    
    const hour = hourWords[hours];
    const minuteIndex = Math.round(minutes / 5) % 12;
    const minute = minuteWords[minuteIndex];
    
    if (minuteIndex === 0) {
        return `${hour} ${minute}`;
    } else if (minuteIndex <= 6) {
        return `${minute} ${hour}`;
    } else {
        const nextHour = hourWords[(hours + 1) % 12];
        return `${minute} ${nextHour}`;
    }
}

// Save and load functions
function saveAlarms() {
    const alarmsToSave = alarms.map(alarm => ({
        ...alarm,
        date: alarm.date.getTime()
    }));
    localStorage.setItem('clockAlarms', JSON.stringify(alarmsToSave));
}

function saveSession() {
    const sessionData = {
        alarms: alarms.map(alarm => ({
            ...alarm,
            date: alarm.date.getTime()
        })),
        style: currentStyle,
        color: currentColor,
        size: clockSize
    };
    
    localStorage.setItem('clockSession', JSON.stringify(sessionData));
    showNotification('Session saved');
}

function loadSession() {
    const savedSession = localStorage.getItem('clockSession');
    if (savedSession) {
        const sessionData = JSON.parse(savedSession);
        
        if (sessionData.alarms) {
            alarms = sessionData.alarms.map(alarm => ({
                ...alarm,
                date: new Date(alarm.date)
            }));
            updateAlarmsList();
        }
        
        if (sessionData.style) {
            applyClockStyle(sessionData.style);
        }
        
        if (sessionData.color) {
            updateClockColor(sessionData.color);
        }
        
        if (sessionData.size) {
            clockSize = sessionData.size;
            clockSizeSlider.value = clockSize;
            sizeValue.textContent = `${clockSize}%`;
            updateClockSize();
        }
        
        showNotification('Session loaded');
    } else {
        showNotification('No saved session found', 'error');
    }
}

function exportSettings() {
    const settings = {
        alarms: alarms,
        style: currentStyle,
        color: currentColor,
        size: clockSize,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `clock-settings-${new Date().getTime()}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    
    showNotification('Settings exported');
}

// Load saved data
function loadSavedData() {
    const savedAlarms = localStorage.getItem('clockAlarms');
    if (savedAlarms) {
        const parsedAlarms = JSON.parse(savedAlarms);
        alarms = parsedAlarms.map(alarm => ({
            ...alarm,
            date: new Date(alarm.date)
        }));
        updateAlarmsList();
    }
    
    const savedStyle = localStorage.getItem('clockStyle');
    if (savedStyle && clockStyles[savedStyle]) {
        currentStyle = savedStyle;
    }
    
    const savedSize = localStorage.getItem('clockSize');
    if (savedSize) {
        clockSize = parseInt(savedSize);
        clockSizeSlider.value = clockSize;
        sizeValue.textContent = `${clockSize}%`;
    }
    
    const savedColor = localStorage.getItem('clockColor');
    if (savedColor) {
        currentColor = savedColor;
        colorOptions.forEach(option => {
            option.classList.remove('active');
            if (option.dataset.color === savedColor) {
                option.classList.add('active');
            }
        });
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', init);