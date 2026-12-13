const copyEmailButton = document.querySelector('.copy-email');
const emailFallback = document.querySelector('.email-fallback');
let copyResetTimer;

copyEmailButton?.addEventListener('click', async () => {
    clearTimeout(copyResetTimer);
    try {
        await navigator.clipboard.writeText(copyEmailButton.dataset.email);
        emailFallback.hidden = true;
        copyEmailButton.textContent = 'Copied!';
        copyResetTimer = setTimeout(() => {
            copyEmailButton.textContent = 'Copy email';
        }, 2000);
    } catch {
        copyEmailButton.textContent = 'Select and copy email';
        emailFallback.hidden = false;
        emailFallback.focus();
        emailFallback.select();
    }
});

// Keep native details behavior when animation is unavailable or unwanted.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const finishTransitions = [];

if (typeof Element.prototype.animate === 'function') {
    document.querySelectorAll('details').forEach((details) => {
        const summary = details.querySelector('summary');
        let animation = null;
        let expanded = details.open;

        const finish = () => {
            if (animation) {
                animation.onfinish = null;
                animation.cancel();
                animation = null;
            }
            details.open = expanded;
            details.style.overflow = '';
        };

        finishTransitions.push(() => { if (animation) finish(); });

        summary.addEventListener('click', (event) => {
            if (reducedMotion.matches) {
                if (animation) finish();
                return;
            }
            event.preventDefault();

            const startHeight = details.getBoundingClientRect().height;
            expanded = animation ? !expanded : !details.open;
            if (animation) {
                animation.onfinish = null;
                animation.cancel();
            }

            // Measure the destination, then keep content visible until closing ends.
            details.open = expanded;
            const endHeight = details.getBoundingClientRect().height;
            details.open = true;
            details.style.overflow = 'hidden';

            animation = details.animate(
                [{ height: `${startHeight}px` }, { height: `${endHeight}px` }],
                { duration: 280, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            );
            animation.onfinish = finish;
        });

        // Restore natural sizing if the viewport changes during a transition.
        window.addEventListener('resize', () => {
            if (animation) finish();
        });
        reducedMotion.addEventListener('change', () => {
            if (animation) finish();
        });
    });
}

// Print the live resume, including sections that are collapsed on screen.
// Restore the reader's exact expanded/collapsed state after saving or canceling.
let printState = null;
function preparePrint() {
    if (printState) return;
    finishTransitions.forEach((finish) => finish());
    printState = Array.from(document.querySelectorAll('details'), (details) => ({
        details, open: details.open
    }));
    printState.forEach(({ details }) => { details.open = true; });
}
function restorePrint() {
    if (!printState) return;
    printState.forEach(({ details, open }) => { details.open = open; });
    printState = null;
}
window.addEventListener('beforeprint', preparePrint);
window.addEventListener('afterprint', restorePrint);
