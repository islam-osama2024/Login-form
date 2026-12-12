/* Card with three faces (welcome, login, sign up) that flips between them,
   plus floating labels, press ripple, validation feedback and a light pointer tilt. */
(function () {
    var flip = document.getElementById('flip');
    var wrapper = document.querySelector('.wrapper');
    if (!flip || !wrapper) return;

    var faces = {
        welcome: document.getElementById('welcomeFace'),
        login: document.getElementById('loginForm'),
        signup: document.getElementById('signupForm')
    };
    var panel = document.querySelector('.panel--welcome');
    var panelLead = document.getElementById('panelLead');
    var panelCopy = {
        welcome: 'Sign in to pick up where you left off, or create an account to get started.',
        login: 'Sign in to pick up where you left off.',
        signup: 'Create your account and start building.'
    };
    var wide = window.matchMedia('(min-width: 900px)');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var current = wide.matches ? 'login' : 'welcome';
    var angle = 0;

    /* Keep exactly one face pointing at the viewer: the card rotates by 180 and the
       incoming face is pre-placed on the far side, so the flip always reads as one move. */
    function placeFaces() {
        Object.keys(faces).forEach(function (key) {
            var face = faces[key];
            if (!face) return;
            var visible = key === current;
            face.style.transform = 'rotateY(' + ((visible ? 0 : 180) - angle) + 'deg)';
            face.classList.toggle('is-active', visible);
            if (visible) {
                face.removeAttribute('aria-hidden');
            } else {
                face.setAttribute('aria-hidden', 'true');
            }
        });
        flip.style.transform = 'rotateY(' + angle + 'deg)';
        if (panel) panel.classList.toggle('is-alt', current === 'signup');
        if (panelLead) panelLead.textContent = panelCopy[current] || panelCopy.login;
    }

    function syncHeight() {
        if (faces[current]) flip.style.height = faces[current].offsetHeight + 'px';
    }

    placeFaces();
    syncHeight();
    window.addEventListener('resize', syncHeight);

    /* wide screens show the welcome panel beside the form, so the card opens on the form */
    function fitMode() {
        if (wide.matches && current === 'welcome') {
            current = 'login';
            placeFaces();
        }
        syncHeight();
    }
    if (wide.addEventListener) {
        wide.addEventListener('change', fitMode);
    } else if (wide.addListener) {
        wide.addListener(fitMode);
    }
    window.addEventListener('load', syncHeight);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncHeight);
    }

    function showPane(name) {
        if (!faces[name] || name === current) return;
        current = name;

        angle += 180;
        placeFaces();
        syncHeight();

        var target = faces[name];
        if (window.matchMedia('(pointer: fine)').matches) {
            window.setTimeout(function () {
                var first = target.querySelector('input');
                if (first) first.focus({ preventScroll: true });
            }, reduce ? 0 : 300);
        }
    }

    Array.prototype.forEach.call(document.querySelectorAll('[data-pane]'), function (trigger) {
        trigger.addEventListener('click', function (event) {
            event.preventDefault();
            showPane(trigger.getAttribute('data-pane'));
        });
    });

        /* "Coming soon" toast — for the links and the submit button that have no backend yet */
    var toast = null;
    var toastTimer = null;
    function showSoon(message) {
        if (!toast) {
            toast = document.createElement("div");
            toast.className = "soon-toast";
            toast.setAttribute("role", "status");
            toast.setAttribute("aria-live", "polite");
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.remove("is-on");
        void toast.offsetWidth;
        toast.classList.add("is-on");
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
            toast.classList.remove("is-on");
        }, 2800);
    }

    Array.prototype.forEach.call(document.querySelectorAll("[data-soon]"), function (trigger) {
        trigger.addEventListener("click", function (event) {
            event.preventDefault();
            showSoon(trigger.getAttribute("data-soon") || "Coming soon — this demo has no backend yet.");
        });
    });
    function validate(form) {
        var firstBad = null;
        Array.prototype.forEach.call(form.querySelectorAll('input[required]'), function (field) {
            var bad = !field.value.trim() || !field.checkValidity();
            if (!bad && field.id === 'confirmpass') {
                var pw = document.getElementById('newpass');
                bad = pw && field.value !== pw.value;
            }
            field.classList.toggle('is-error', bad);
            if (bad && !firstBad) firstBad = field;
        });
        return firstBad;
    }

    Array.prototype.forEach.call(document.querySelectorAll('form.face'), function (form) {
        Array.prototype.forEach.call(form.querySelectorAll('input[required]'), function (field) {
            field.addEventListener('input', function () {
                if (field.value.trim() && field.checkValidity()) {
                    field.classList.remove('is-error');
                }
            });
        });

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            var firstBad = validate(form);
            if (!firstBad) {
                showSoon('Coming soon — this demo has no backend yet.');
                return;
            }
            event.preventDefault();
            if (!reduce) {
                form.classList.remove('shake');
                void form.offsetWidth;
                form.classList.add('shake');
                window.setTimeout(function () { form.classList.remove('shake'); }, 560);
            }
            firstBad.focus();
        });
    });

    if (!reduce) {
        Array.prototype.forEach.call(document.querySelectorAll('.btn'), function (button) {
            button.addEventListener('pointerdown', function (event) {
                var rect = button.getBoundingClientRect();
                var size = Math.max(rect.width, rect.height) * 2;
                var dot = document.createElement('span');
                dot.className = 'ripple';
                dot.style.width = size + 'px';
                dot.style.height = size + 'px';
                dot.style.left = (event.clientX - rect.left - size / 2) + 'px';
                dot.style.top = (event.clientY - rect.top - size / 2) + 'px';
                button.appendChild(dot);
                window.setTimeout(function () {
                    if (dot.parentNode) dot.parentNode.removeChild(dot);
                }, 640);
            });
        });
    }

    if (!reduce && (window.matchMedia('(any-pointer: fine)').matches || window.innerWidth >= 1024)) {
        wrapper.addEventListener('animationend', function () {
            wrapper.style.animation = 'none';
        });
        var hovering = false;
        wrapper.addEventListener('pointerenter', function () {
            hovering = true;
            wrapper.style.transform = '';
        });
        wrapper.addEventListener('pointerleave', function () {
            hovering = false;
        });
        document.addEventListener('pointermove', function (event) {
            if (hovering) return;
            var x = event.clientX / window.innerWidth - 0.5;
            var y = event.clientY / window.innerHeight - 0.5;
            wrapper.style.transform = 'perspective(1000px) rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
        });
        document.addEventListener('pointerleave', function () {
            wrapper.style.transform = '';
        });
    }
}());
