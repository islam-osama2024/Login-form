/* Login / Sign Up card: 3D flip between faces, floating labels, press ripple,
   validation feedback and a light pointer tilt on desktop. */
(function () {
    var flip = document.getElementById('flip');
    var wrapper = document.querySelector('.wrapper');
    if (!flip || !wrapper) return;

    var faces = {
        login: document.getElementById('loginForm'),
        signup: document.getElementById('signupForm')
    };
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var current = 'login';

    function faceHeight(face) {
        return face ? face.offsetHeight : 0;
    }

    function syncHeight() {
        flip.style.height = faceHeight(faces[current]) + 'px';
    }

    syncHeight();
    window.addEventListener('resize', syncHeight);
    window.addEventListener('load', syncHeight);
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncHeight);
    }

    function showPane(name) {
        if (!faces[name] || name === current) return;
        var outgoing = faces[current];
        var incoming = faces[name];
        current = name;

        flip.style.height = faceHeight(outgoing) + 'px';
        void flip.offsetHeight;

        flip.classList.toggle('is-flipped', name === 'signup');
        outgoing.classList.remove('is-active');
        outgoing.setAttribute('aria-hidden', 'true');
        incoming.classList.add('is-active');
        incoming.removeAttribute('aria-hidden');
        flip.style.height = faceHeight(incoming) + 'px';

        window.setTimeout(function () {
            if (current === name) syncHeight();
        }, 640);

        if (window.matchMedia('(pointer: fine)').matches) {
            window.setTimeout(function () {
                var first = incoming.querySelector('input');
                if (first) first.focus({ preventScroll: true });
            }, reduce ? 0 : 360);
        }
    }

    Array.prototype.forEach.call(document.querySelectorAll('.switch-link'), function (link) {
        link.addEventListener('click', function (event) {
            event.preventDefault();
            showPane(link.getAttribute('data-pane'));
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

    Array.prototype.forEach.call(document.querySelectorAll('.face'), function (form) {
        Array.prototype.forEach.call(form.querySelectorAll('input[required]'), function (field) {
            field.addEventListener('input', function () {
                if (field.value.trim() && field.checkValidity()) {
                    field.classList.remove('is-error');
                }
            });
        });

        form.addEventListener('submit', function (event) {
            var firstBad = validate(form);
            if (!firstBad) return;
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
        document.addEventListener('pointermove', function (event) {
            var x = event.clientX / window.innerWidth - 0.5;
            var y = event.clientY / window.innerHeight - 0.5;
            wrapper.style.transform = 'perspective(1000px) rotateY(' + (x * 5).toFixed(2) + 'deg) rotateX(' + (-y * 5).toFixed(2) + 'deg)';
        });
        document.addEventListener('pointerleave', function () {
            wrapper.style.transform = '';
        });
    }
}());
