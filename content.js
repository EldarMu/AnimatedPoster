(() => {
    if (window.__CLIPPY_CAT_ACTIVE__) {
        return;
    }
    window.__CLIPPY_CAT_ACTIVE__ = true;

    const root = document.createElement('div');
    root.id = 'clippy-cat-root';

    const cat = document.createElement('div');
    cat.id = 'clippy-cat';
    cat.innerHTML = `
    <div class="cat-shadow"></div>
    <div class="cat-tail"></div>
    <div class="cat-torso">
      <div class="cat-stripe s1"></div>
      <div class="cat-stripe s2"></div>
      <div class="cat-stripe s3"></div>
    </div>
    <div class="cat-head">
      <div class="cat-ear left"><div class="cat-inner-ear"></div></div>
      <div class="cat-ear right"><div class="cat-inner-ear"></div></div>
      <div class="cat-eye left"><div class="cat-pupil"></div></div>
      <div class="cat-eye right"><div class="cat-pupil"></div></div>
      <div class="cat-muzzle"></div>
      <div class="cat-nose"></div>
      <div class="cat-whiskers"></div>
    </div>
    <div class="cat-legs">
      <div class="cat-leg l1"></div>
      <div class="cat-leg l2"></div>
      <div class="cat-leg l3"></div>
      <div class="cat-leg l4"></div>
    </div>
  `;

    const bubble = document.createElement('div');
    bubble.id = 'clippy-cat-bubble';
    bubble.textContent = 'Ready';

    root.append(cat, bubble);
    document.documentElement.appendChild(root);

    const head = cat.querySelector('.cat-head');
    const tail = cat.querySelector('.cat-tail');
    const pupils = [...cat.querySelectorAll('.cat-pupil')];

    const getViewport = () => ({ width: window.innerWidth, height: window.innerHeight });
    let position = CatPhysics.clampPointToViewport({ x: 120, y: window.innerHeight - 120 }, getViewport());
    let velocity = { x: 0, y: 0 };
    let target = { ...position };
    let mouse = { ...position };

    const constants = {
        maxSpeed: 1200,
        maxAccel: 3400,
        damping: 11,
        slowdownFactor: 7,
        arriveRadius: 8
    };

    function setTargetPoint(point) {
        target = CatPhysics.clampPointToViewport(point, getViewport());
        bubble.textContent = 'On my way';
    }

    function setTargetRect(rect) {
        target = CatPhysics.buildTargetFromRect(rect, getViewport());
        bubble.textContent = 'Heading there';
    }

    function applyPosition() {
        cat.style.left = `${position.x}px`;
        cat.style.top = `${position.y}px`;
        bubble.style.left = `${position.x}px`;
        bubble.style.top = `${position.y}px`;
    }

    window.addEventListener('mousemove', (event) => {
        mouse = { x: event.clientX, y: event.clientY };
    }, { passive: true });

    window.addEventListener('click', (event) => {
        setTargetPoint({ x: event.clientX, y: event.clientY });
    }, true);

    window.addEventListener('resize', () => {
        position = CatPhysics.clampPointToViewport(position, getViewport());
        target = CatPhysics.clampPointToViewport(target, getViewport());
        applyPosition();
    }, { passive: true });

    window.ClippyCatController = {
        lookAt(point) {
            mouse = { x: point.x, y: point.y };
        },
        moveToPoint(point) {
            setTargetPoint(point);
        },
        moveToRect(rect) {
            setTargetRect(rect);
        },
        setThought(text) {
            bubble.textContent = String(text || '').slice(0, 64) || '...';
        },
        getState() {
            return {
                position: { ...position },
                velocity: { ...velocity },
                target: { ...target },
                mouse: { ...mouse }
            };
        }
    };

    applyPosition();

    let lastTick = performance.now();
    function tick(now) {
        const dt = Math.min((now - lastTick) / 1000, 0.033);
        lastTick = now;

        const update = CatPhysics.stepSpringMotion({ position, velocity, target }, dt, constants);
        position = update.position;
        velocity = update.velocity;

        if (update.arrived) {
            bubble.textContent = 'Idle';
            cat.classList.remove('walking');
        }

        const speed = Math.hypot(velocity.x, velocity.y);
        if (speed > 40) {
            cat.classList.add('walking');
            // Scale step duration between 120ms (fast) and 450ms (slow)
            const stepDuration = Math.max(120, Math.min(450, 60000 / (speed + 100)));
            root.style.setProperty('--step-duration', `${stepDuration}ms`);
        } else {
            cat.classList.remove('walking');
        }

        if (velocity.x > 25) {
            cat.classList.add('facing-right');
        } else if (velocity.x < -25) {
            cat.classList.remove('facing-right');
        }

        const look = CatPhysics.computeLook(position, mouse, 20, 3.2);
        head.style.transform = `rotate(${look.faceDeg}deg)`;

        for (const pupil of pupils) {
            pupil.style.transform = `translate(${look.pupilOffset.x}px, ${look.pupilOffset.y}px)`;
        }

        const wagDegrees = Math.sin(now / 140) * Math.min(18, 4 + speed / 130);
        tail.style.transform = `rotate(${wagDegrees}deg)`;

        applyPosition();
        requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
})();
