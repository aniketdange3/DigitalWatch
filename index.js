document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const clockElement = document.getElementById('digital-clock');
    const dateElement = document.getElementById('current-date');
    const navButtons = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.view-section');
    
    // World Clocks elements
    const londonTime = document.getElementById('world-time-london');
    const tokyoTime = document.getElementById('world-time-tokyo');
    const nyTime = document.getElementById('world-time-ny');
    const sydneyTime = document.getElementById('world-time-sydney');

    // Update Main Digital Clock
    function updateClock() {
        const now = new Date();
        
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        
        if(clockElement) {
            clockElement.textContent = `${hours}:${minutes}:${seconds}`;
        }
        
        if(dateElement) {
            const options = { weekday: 'long', month: 'long', day: 'numeric' };
            dateElement.textContent = now.toLocaleDateString('en-US', options);
        }
    }

    // Update World Clocks
    function updateWorldClocks() {
        const now = new Date();
        
        // London (GMT/BST)
        if(londonTime) {
            londonTime.textContent = now.toLocaleTimeString('en-GB', { timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit' });
        }
        
        // Tokyo (JST)
        if(tokyoTime) {
            tokyoTime.textContent = now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' });
        }
        
        // New York (EST/EDT)
        if(nyTime) {
            nyTime.textContent = now.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', hour12: false });
        }
        
        // Sydney (AEST/AEDT)
        if(sydneyTime) {
            sydneyTime.textContent = now.toLocaleTimeString('en-AU', { timeZone: 'Australia/Sydney', hour: '2-digit', minute: '2-digit', hour12: false });
        }
    }

    // Initialize clocks and set intervals
    setInterval(updateClock, 1000);
    setInterval(updateWorldClocks, 60000); // World clocks only need minute updates
    updateClock();
    updateWorldClocks();

    // Tab Navigation Logic
    navButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // 1. Update active tab UI
            navButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 2. Hide all views
            views.forEach(view => {
                view.classList.add('hidden');
            });
            
            // 3. Show target view
            const targetId = this.getAttribute('data-target');
            const targetView = document.getElementById(targetId);
            if (targetView) {
                targetView.classList.remove('hidden');
            }
            
            // Haptic feedback logic could go here
            console.log('Switched to view:', targetId);
        });
    });

    // FAB interaction
    const fab = document.querySelector('.fab');
    if (fab) {
        fab.addEventListener('click', () => {
            console.log('FAB clicked - Contextual action based on active view');
            
            // Example contextual logic
            const activeViewId = document.querySelector('.view-section:not(.hidden)').id;
            if (activeViewId === 'view-alarms') {
                alert("Add New Alarm dialog would open here.");
            } else if (activeViewId === 'view-world') {
                alert("Add New City dialog would open here.");
            } else {
                alert("General Quick Action");
            }
        });
    }
});
