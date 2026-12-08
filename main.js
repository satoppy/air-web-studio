const heroImage = document.querySelector('.page-hero__image');

if (heroImage) {
    const showHeroImage = () => {
        const decode = typeof heroImage.decode === 'function'
            ? heroImage.decode().catch(() => {})
            : Promise.resolve();

        decode.finally(() => {
            requestAnimationFrame(() => heroImage.classList.add('is-loaded'));
        });
    };

    if (heroImage.complete) {
        showHeroImage();
    } else {
        heroImage.addEventListener('load', showHeroImage, { once: true });
        heroImage.addEventListener('error', () => heroImage.classList.add('is-loaded'), { once: true });
    }
}

const revealTargets = document.querySelectorAll([
    '#main-content > .section',
    '.simple-page-title',
    '.policy-content',
    '.sitemap-content',
    '.error-page__inner',
].join(', '));
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (window.motionReadyFallback) {
    window.clearTimeout(window.motionReadyFallback);
    window.motionReadyFallback = null;
}

if (revealTargets.length > 0
    && 'IntersectionObserver' in window
    && !prefersReducedMotion) {
    const revealOrder = new Map(
        Array.from(revealTargets, (target, index) => [target, index])
    );
    const revealStepDelay = 280;
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries
            .filter((entry) => entry.isIntersecting)
            .sort((entryA, entryB) => (
                revealOrder.get(entryA.target) - revealOrder.get(entryB.target)
            ))
            .forEach((entry, index) => {
                observer.unobserve(entry.target);

                window.setTimeout(() => {
                    entry.target.classList.add('is-revealed');
                }, index * revealStepDelay);
            });
    }, {
        rootMargin: '0px',
        threshold: .01,
    });

    revealTargets.forEach((target) => revealObserver.observe(target));
} else {
    document.documentElement.classList.remove('motion-ready');
}

const menuButton = document.querySelector('[data-menu-button]');
const navigation = document.querySelector('[data-navigation]');

function closeMenu() {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('is-open');
    document.body.classList.remove('menu-open');
}

if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
        const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
        menuButton.setAttribute('aria-expanded', String(willOpen));
        navigation.classList.toggle('is-open', willOpen);
        document.body.classList.toggle('menu-open', willOpen);
    });

    navigation.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
            closeMenu();
            menuButton.focus();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth >= 960) closeMenu();
    });
}

if (!prefersReducedMotion && 'animate' in Element.prototype) {
    document.querySelectorAll('.faq-list details').forEach((details) => {
        const summary = details.querySelector('summary');
        const answer = details.querySelector(':scope > p');

        if (!summary || !answer) return;

        let heightAnimation = null;
        let answerAnimation = null;
        let isClosing = false;
        let animationSequence = 0;

        const finishAnimation = (isOpen, sequence) => {
            if (sequence !== animationSequence) return;

            details.open = isOpen;
            details.classList.remove('is-closing');
            details.style.height = '';
            details.style.overflow = '';
            answer.style.opacity = '';
            heightAnimation = null;
            answerAnimation = null;
            isClosing = false;
        };

        const getHeights = () => {
            const detailsStyle = getComputedStyle(details);
            const borderHeight = Number.parseFloat(detailsStyle.borderTopWidth)
                + Number.parseFloat(detailsStyle.borderBottomWidth);

            return {
                closed: summary.offsetHeight
                    + Number.parseFloat(detailsStyle.paddingTop)
                    + Number.parseFloat(detailsStyle.paddingBottom)
                    + borderHeight,
                open: details.scrollHeight + borderHeight,
            };
        };

        const preserveCurrentState = () => {
            const height = details.getBoundingClientRect().height;
            const opacity = Number.parseFloat(getComputedStyle(answer).opacity);

            details.style.height = `${height}px`;
            answer.style.opacity = String(opacity);

            heightAnimation?.cancel();
            answerAnimation?.cancel();

            return { height, opacity };
        };

        const animateHeight = (startHeight, endHeight, isOpen, sequence) => {
            heightAnimation = details.animate(
                { height: [`${startHeight}px`, `${endHeight}px`] },
                { duration: 440, easing: 'cubic-bezier(.4, 0, .2, 1)' }
            );
            heightAnimation.onfinish = () => finishAnimation(isOpen, sequence);
        };

        const openDetails = () => {
            const wasOpen = details.open;
            const currentState = preserveCurrentState();
            const sequence = ++animationSequence;

            details.open = true;
            details.classList.remove('is-closing');
            details.style.overflow = 'hidden';
            isClosing = false;

            const heights = getHeights();
            const startOpacity = wasOpen ? currentState.opacity : 0;

            // フェード終了後も表示状態を維持し、高さのアニメーション完了まで
            // 一瞬非表示に戻ることを防ぐ。
            answer.style.opacity = '1';
            animateHeight(currentState.height, heights.open, true, sequence);
            answerAnimation = answer.animate(
                { opacity: [startOpacity, 1] },
                { duration: 320, easing: 'ease-in-out' }
            );
        };

        const closeDetails = () => {
            const currentState = preserveCurrentState();
            const sequence = ++animationSequence;

            details.classList.add('is-closing');
            details.style.overflow = 'hidden';
            isClosing = true;

            answerAnimation = answer.animate(
                { opacity: [currentState.opacity, 0] },
                { duration: 180, easing: 'ease-out' }
            );
            answerAnimation.onfinish = () => {
                if (sequence !== animationSequence) return;

                answer.style.opacity = '0';
                answerAnimation = null;

                const heights = getHeights();
                animateHeight(
                    details.getBoundingClientRect().height,
                    heights.closed,
                    false,
                    sequence
                );
            };
        };

        summary.addEventListener('click', (event) => {
            event.preventDefault();

            if (!details.open || isClosing) {
                openDetails();
                return;
            }

            closeDetails();
        });
    });
}

const packageLightbox = document.querySelector('[data-package-lightbox]');

if (packageLightbox instanceof HTMLDialogElement
    && typeof packageLightbox.showModal === 'function') {
    const lightboxImage = packageLightbox.querySelector('[data-package-lightbox-image]');
    const lightboxCaption = packageLightbox.querySelector('[data-package-lightbox-caption]');
    const lightboxCounter = packageLightbox.querySelector('[data-package-lightbox-counter]');
    const lightboxClose = packageLightbox.querySelector('[data-package-lightbox-close]');
    const lightboxPrevious = packageLightbox.querySelector('[data-package-lightbox-previous]');
    const lightboxNext = packageLightbox.querySelector('[data-package-lightbox-next]');
    const galleryItems = [...document.querySelectorAll('[data-package-gallery-item]')];
    let lightboxTrigger = null;
    let lightboxIndex = -1;

    const showLightboxImage = (index) => {
        const item = galleryItems[index];

        if (!item || !lightboxImage || !lightboxCaption) return;

        lightboxIndex = index;
        lightboxTrigger = item;
        lightboxImage.src = item.href;
        lightboxImage.alt = item.dataset.galleryAlt || '';
        lightboxCaption.textContent = item.dataset.galleryCaption || item.dataset.galleryAlt || '';

        if (lightboxCounter) {
            lightboxCounter.textContent = `${index + 1} / ${galleryItems.length}`;
        }

        if (lightboxPrevious) lightboxPrevious.disabled = index === 0;
        if (lightboxNext) lightboxNext.disabled = index === galleryItems.length - 1;
    };

    const moveLightboxImage = (offset) => {
        const nextIndex = lightboxIndex + offset;

        if (nextIndex < 0 || nextIndex >= galleryItems.length) return;

        showLightboxImage(nextIndex);
    };

    galleryItems.forEach((item, index) => {
        item.addEventListener('click', (event) => {
            if (!lightboxImage || !lightboxCaption) return;

            event.preventDefault();
            showLightboxImage(index);
            packageLightbox.showModal();
            packageLightbox.focus({ preventScroll: true });
        });
    });

    lightboxClose?.addEventListener('click', () => packageLightbox.close());
    lightboxPrevious?.addEventListener('click', () => moveLightboxImage(-1));
    lightboxNext?.addEventListener('click', () => moveLightboxImage(1));

    packageLightbox.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            event.preventDefault();
            moveLightboxImage(-1);
        }

        if (event.key === 'ArrowRight') {
            event.preventDefault();
            moveLightboxImage(1);
        }
    });

    packageLightbox.addEventListener('click', (event) => {
        if (event.target === packageLightbox) packageLightbox.close();
    });

    packageLightbox.addEventListener('close', () => {
        lightboxImage?.removeAttribute('src');
        lightboxTrigger?.focus();
        lightboxTrigger = null;
        lightboxIndex = -1;
    });
}

const backToTop = document.querySelector('.back-to-top');

if (backToTop) {
    const scrollDuration = 800;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const root = document.documentElement;
    let scrollAnimationFrame = 0;
    let backToTopUpdateFrame = 0;
    let backToTopVisible = backToTop.classList.contains('is-visible');
    let previousScrollBehavior = '';

    const stopScrollAnimation = () => {
        if (!scrollAnimationFrame) {
            return;
        }

        cancelAnimationFrame(scrollAnimationFrame);
        scrollAnimationFrame = 0;
        root.style.scrollBehavior = previousScrollBehavior;
    };

    const scrollToPageTop = (event) => {
        event.preventDefault();
        stopScrollAnimation();

        const startPosition = window.scrollY;

        if (startPosition === 0) {
            return;
        }

        if (reducedMotion.matches) {
            window.scrollTo({ top: 0, behavior: 'auto' });
            return;
        }

        const startTime = performance.now();
        previousScrollBehavior = root.style.scrollBehavior;
        root.style.scrollBehavior = 'auto';

        const animateScroll = (currentTime) => {
            const progress = Math.min((currentTime - startTime) / scrollDuration, 1);
            const easedProgress = (1 - Math.cos(Math.PI * progress)) / 2;

            window.scrollTo(0, Math.round(startPosition * (1 - easedProgress)));

            if (progress < 1) {
                scrollAnimationFrame = requestAnimationFrame(animateScroll);
                return;
            }

            scrollAnimationFrame = 0;
            root.style.scrollBehavior = previousScrollBehavior;
        };

        scrollAnimationFrame = requestAnimationFrame(animateScroll);
    };

    const updateBackToTop = () => {
        backToTopUpdateFrame = 0;
        const shouldBeVisible = window.scrollY > 300;

        if (shouldBeVisible === backToTopVisible) {
            return;
        }

        backToTopVisible = shouldBeVisible;
        backToTop.classList.toggle('is-visible', shouldBeVisible);
    };

    const requestBackToTopUpdate = () => {
        if (backToTopUpdateFrame) {
            return;
        }

        backToTopUpdateFrame = requestAnimationFrame(updateBackToTop);
    };

    backToTop.addEventListener('click', scrollToPageTop);
    window.addEventListener('scroll', requestBackToTopUpdate, { passive: true });
    window.addEventListener('wheel', stopScrollAnimation, { passive: true });
    window.addEventListener('touchstart', stopScrollAnimation, { passive: true });
}
