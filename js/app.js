(function () {
    'use strict';

    var storageKey = 'hamilton-chrono-v1';
    var state = { mode: 'reset', elapsed: 0, startedAt: 0 };
    var frame = null;
    var interval = null;
    var hour = document.getElementById('hour-hand');
    var minute = document.getElementById('minute-hand');
    var seconds = document.getElementById('chrono-hand');
    var top = document.getElementById('top-hand');
    var bottom = document.getElementById('bottom-hand');
    var day = document.getElementById('weekday');
    var date = document.getElementById('date');
    var weekdays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    var startButton = document.getElementById('start-stop');
    var resetButton = document.getElementById('reset');

    function restore() {
        try {
            var saved = JSON.parse(localStorage.getItem(storageKey));
            if (saved && ['reset', 'running', 'paused'].indexOf(saved.mode) !== -1 &&
                typeof saved.elapsed === 'number' && isFinite(saved.elapsed) && saved.elapsed >= 0 &&
                typeof saved.startedAt === 'number' && isFinite(saved.startedAt) && saved.startedAt >= 0) {
                state = saved;
            }
        } catch (error) { /* Storage can be unavailable in the runtime. */ }
    }

    function persist() {
        try { localStorage.setItem(storageKey, JSON.stringify(state)); }
        catch (error) { /* Timekeeping still works without storage. */ }
    }

    function elapsedAt(now) {
        return state.elapsed + (state.mode === 'running' ? Math.max(0, now - state.startedAt) : 0);
    }

    function rotate(element, angle, x, y) {
        element.setAttribute('transform', 'rotate(' + angle + ' ' + x + ' ' + y + ')');
    }

    function render() {
        var now = new Date();
        var realSeconds = now.getSeconds() + now.getMilliseconds() / 1000;
        var realMinutes = now.getMinutes() + realSeconds / 60;
        var chronoSeconds = elapsedAt(now.getTime()) / 1000;

        rotate(hour, (now.getHours() % 12 + realMinutes / 60) * 30, 180, 180);
        rotate(minute, realMinutes * 6, 180, 180);
        rotate(seconds, ((state.mode === 'reset' ? realSeconds : chronoSeconds) % 60) * 6, 180, 180);
        rotate(top, (chronoSeconds % 1800) / 5, 180, 95);
        // Lower dial is live small seconds when reset, elapsed hours otherwise.
        rotate(bottom, state.mode === 'reset' ? 0 : (chronoSeconds % 43200) / 120, 180, 265);
        if (day.textContent !== weekdays[now.getDay()]) day.textContent = weekdays[now.getDay()];
        if (date.textContent !== String(now.getDate())) date.textContent = now.getDate();
    }

    function animate() {
        render();
        frame = requestAnimationFrame(animate);
    }

    function schedule() {
        if (frame !== null) cancelAnimationFrame(frame);
        if (interval !== null) clearInterval(interval);
        frame = interval = null;
        render();
        if (!document.hidden) {
            if (state.mode === 'running') frame = requestAnimationFrame(animate);
            else interval = setInterval(render, 1000);
        }
        startButton.setAttribute('aria-pressed', state.mode === 'running' ? 'true' : 'false');
        resetButton.setAttribute('aria-disabled', state.mode === 'paused' ? 'false' : 'true');
    }

    function toggle() {
        var now = Date.now();
        if (state.mode === 'running') {
            state.elapsed = elapsedAt(now);
            state.startedAt = 0;
            state.mode = 'paused';
        } else {
            state.startedAt = now;
            state.mode = 'running';
        }
        persist();
        schedule();
    }

    function reset() {
        if (state.mode !== 'paused') return;
        state = { mode: 'reset', elapsed: 0, startedAt: 0 };
        persist();
        schedule();
    }

    function bindPusher(element, action) {
        var lastTouch = 0;
        element.addEventListener('touchstart', function (event) {
            event.preventDefault();
            lastTouch = Date.now();
            action();
        });
        element.addEventListener('click', function () {
            if (Date.now() - lastTouch > 700) action();
        });
        element.addEventListener('keydown', function (event) {
            if (event.keyCode === 13 || event.keyCode === 32) {
                event.preventDefault();
                action();
            }
        });
    }

    bindPusher(startButton, toggle);
    bindPusher(resetButton, reset);
    // NOT VERIFIED on device: the watch shell may intercept the back key.
    document.addEventListener('tizenhwkey', function (event) {
        if (event.keyName === 'back') {
            event.preventDefault();
            toggle();
        }
    });
    document.addEventListener('visibilitychange', schedule);
    restore();
    schedule();
}());
