/* Login page micro-interactions: press ripple, validation feedback, pointer tilt. */
(function () {
    var form = document.getElementById('loginForm');
    if (!form) return;

    var wrapper = document.querySelector('.wrapper');
    var button = form.querySelector('.btn');
    var fields = Array.prototype.slice.call(form.querySelectorAll('input[required]'));
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (button && !reduce) {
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
    }

    fields.forEach(function (field) {
        field.addEventListener('input', function () {
            if (field.value.trim()) field.classList.remove('is-error');
        });
    });

    form.addEventListener('submit', function (event) {
        var firstEmpty = null;
        fields.forEach(function (field) {
            var empty = field.value.trim().length === 0;
            field.classList.toggle('is-error', empty);
            if (empty && !firstEmpty) firstEmpty = field;
        });

        if (!firstEmpty) return;

        event.preventDefault();
        if (!reduce) {
            form.classList.remove('shake');
            void form.offsetWidth;
            form.classList.add('shake');
            window.setTimeout(function () { form.classList.remove('shake'); }, 560);
        }
        firstEmpty.focus();
    });

    if (!reduce && wrapper && (window.matchMedia('(any-pointer: fine)').matches || window.innerWidth >= 1024)) {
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
