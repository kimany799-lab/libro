import {useCallback, useEffect, useRef, useState} from 'react';
import type {TouchEvent} from 'react';
import {BOOK_PAGES, COVER_ALT, COVER_IMAGE} from '../data/bookData';
import type {BookPageSpec} from '../data/bookData';

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function PageContent({page}: {page: BookPageSpec}) {
  if (page.type === 'letter') {
    const boxClass = page.variant === 'page1' ? 'text-page-1' : 'text-page-2';
    return (
      <>
        <img src={page.src} alt={page.alt} draggable={false} />
        <div className={`page-text-box ${boxClass}`}>
          <div className="letter-content">
            {page.paragraphs.map((paragraph, index) => {
              if (paragraph.kind === 'lead') {
                return (
                  <p key={index} className="letter-lead">
                    {paragraph.text}
                  </p>
                );
              }
              if (paragraph.kind === 'salutation') {
                return (
                  <p key={index} className="letter-salutation">
                    {paragraph.text}
                  </p>
                );
              }
              if (paragraph.kind === 'signature') {
                return (
                  <p key={index} className="letter-signature">
                    {paragraph.text}
                    {paragraph.secondaryLine ? (
                      <>
                        <br />
                        {paragraph.secondaryLine}
                      </>
                    ) : null}
                  </p>
                );
              }
              return <p key={index}>{paragraph.text}</p>;
            })}
          </div>
        </div>
      </>
    );
  }

  if (page.type === 'image-page') {
    return (
      <img
        src={page.src}
        alt={page.alt}
        draggable={false}
        style={{background: '#fff', color: '#292220'}}
      />
    );
  }

  return (
    <div className="photo-memory-page">
      <div className="memory-border" aria-hidden="true" />
      <div className="polaroid-frame">
        <div className="polaroid-photo-wrap">
          <img src={page.src} alt={page.alt} draggable={false} />
        </div>
        {page.caption ? <p className="polaroid-caption">{page.caption}</p> : null}
      </div>
    </div>
  );
}

export function MemoryBook() {
  const totalSteps = BOOK_PAGES.length;
  const [currentStep, setCurrentStep] = useState(0);
  const [closeButtonMounted, setCloseButtonMounted] = useState(false);

  const bookRef = useRef<HTMLDivElement | null>(null);
  const coverImgRef = useRef<HTMLImageElement | null>(null);
  const leafRefs = useRef<(HTMLDivElement | null)[]>([]);
  const baseRightShadowRef = useRef<HTMLDivElement | null>(null);
  const leafAnglesRef = useRef<number[]>(Array(totalSteps).fill(0));
  const currentStepRef = useRef(0);
  const isAnimatingRef = useRef(false);
  const touchStartRef = useRef<{x: number; y: number}>({x: 0, y: 0});
  const rafRef = useRef<number | null>(null);

  const getUnderShadowEl = useCallback(
    (leafIdx: number): HTMLDivElement | null => {
      if (leafIdx < totalSteps - 1) {
        return leafRefs.current[leafIdx + 1]?.querySelector<HTMLDivElement>(
          '.face-front .under-page-shadow'
        ) ?? null;
      }
      return baseRightShadowRef.current;
    },
    [totalSteps]
  );

  const updateZIndexes = useCallback((activeIdx: number | null) => {
    leafRefs.current.forEach((leafEl, i) => {
      if (!leafEl) return;
      const turned = leafAnglesRef.current[i] <= -90;
      if (i === activeIdx) {
        leafEl.style.zIndex = '200';
      } else if (turned) {
        leafEl.style.zIndex = String(10 + i);
      } else {
        leafEl.style.zIndex = String(100 - i);
      }
      leafEl.setAttribute('data-turned', turned ? 'true' : 'false');
    });
  }, []);

  const renderLeaf = useCallback(
    (leafIdx: number, angleDeg: number) => {
      const leafEl = leafRefs.current[leafIdx];
      if (!leafEl) return;

      const progress = Math.abs(angleDeg) / 180;
      const midArc = Math.sin(progress * Math.PI);
      const liftZ = midArc * 12;

      leafEl.style.transform = `rotateY(${angleDeg.toFixed(3)}deg) translateZ(${liftZ.toFixed(2)}px)`;
      leafEl.style.setProperty('--curl-opacity', (midArc * 0.75).toFixed(3));

      const underShadowEl = getUnderShadowEl(leafIdx);
      if (underShadowEl) {
        underShadowEl.style.setProperty('--under-shadow', (midArc * 0.85).toFixed(3));
      }
    },
    [getUnderShadowEl]
  );

  const renderBookPosition = useCallback((coverAngleDeg: number) => {
    const bookEl = bookRef.current;
    if (!bookEl) return;

    const openRatio = Math.abs(coverAngleDeg) / 180;
    const translateX = -25 * (1 - openRatio);
    bookEl.style.transform = `translateX(${translateX.toFixed(3)}%)`;
    bookEl.setAttribute('data-state', openRatio > 0.15 ? 'open' : 'closed');
  }, []);

  const animateLeaf = useCallback(
    (leafIdx: number, targetAngle: number, duration: number): Promise<void> => {
      return new Promise((resolve) => {
        const startAngle = leafAnglesRef.current[leafIdx];
        const delta = targetAngle - startAngle;
        const isCover = leafIdx === 0;

        if (Math.abs(delta) < 0.01) {
          resolve();
          return;
        }

        const startTime = performance.now();

        const frame = (now: number) => {
          const elapsed = now - startTime;
          const rawProgress = Math.min(elapsed / duration, 1);
          const eased = easeInOutCubic(rawProgress);
          const currentAngle = startAngle + delta * eased;

          leafAnglesRef.current[leafIdx] = currentAngle;
          updateZIndexes(leafIdx);
          renderLeaf(leafIdx, currentAngle);

          if (isCover) {
            renderBookPosition(currentAngle);
          }

          if (rawProgress < 1) {
            rafRef.current = requestAnimationFrame(frame);
          } else {
            rafRef.current = null;
            leafAnglesRef.current[leafIdx] = targetAngle;
            renderLeaf(leafIdx, targetAngle);
            if (isCover) {
              renderBookPosition(targetAngle);
            }
            updateZIndexes(null);
            resolve();
          }
        };

        rafRef.current = requestAnimationFrame(frame);
      });
    },
    [renderBookPosition, renderLeaf, updateZIndexes]
  );

  const syncStep = useCallback((step: number) => {
    currentStepRef.current = step;
    setCurrentStep(step);
  }, []);

  const syncAspectRatioFromCover = useCallback(() => {
    const img = coverImgRef.current;
    if (img && img.naturalWidth && img.naturalHeight) {
      const ratio = img.naturalWidth / img.naturalHeight;
      document.documentElement.style.setProperty('--page-ratio', ratio.toFixed(4));
    }
  }, []);

  useEffect(() => {
    leafAnglesRef.current = Array(totalSteps).fill(0);
    for (let i = 0; i < totalSteps; i++) {
      renderLeaf(i, 0);
    }
    renderBookPosition(0);
    updateZIndexes(null);
    syncAspectRatioFromCover();

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [renderBookPosition, renderLeaf, syncAspectRatioFromCover, totalSteps, updateZIndexes]);

  useEffect(() => {
    if (currentStep > 0) {
      setCloseButtonMounted(true);
      return;
    }
    const timeout = window.setTimeout(() => {
      if (currentStepRef.current === 0) {
        setCloseButtonMounted(false);
      }
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [currentStep]);

  const openCover = useCallback(async () => {
    if (isAnimatingRef.current || currentStepRef.current !== 0) return;
    isAnimatingRef.current = true;
    await animateLeaf(0, -180, 920);
    syncStep(1);
    isAnimatingRef.current = false;
  }, [animateLeaf, syncStep]);

  const nextPage = useCallback(async () => {
    const step = currentStepRef.current;
    if (isAnimatingRef.current || step === 0 || step >= totalSteps) return;
    isAnimatingRef.current = true;
    await animateLeaf(step, -180, 740);
    syncStep(step + 1);
    isAnimatingRef.current = false;
  }, [animateLeaf, syncStep, totalSteps]);

  const closeBookCompletely = useCallback(async () => {
    const startStep = currentStepRef.current;
    if (isAnimatingRef.current || startStep === 0) return;
    isAnimatingRef.current = true;

    const innerDuration = startStep > 3 ? 420 : 560;
    for (let idx = startStep - 1; idx >= 1; idx--) {
      await animateLeaf(idx, 0, innerDuration);
      syncStep(idx);
      await new Promise((r) => window.setTimeout(r, 45));
    }

    await animateLeaf(0, 0, 880);
    syncStep(0);
    isAnimatingRef.current = false;
  }, [animateLeaf, syncStep]);

  const prevPage = useCallback(async () => {
    const step = currentStepRef.current;
    if (isAnimatingRef.current || step === 0) return;
    if (step === 1) {
      await closeBookCompletely();
      return;
    }
    isAnimatingRef.current = true;
    await animateLeaf(step - 1, 0, 720);
    syncStep(step - 1);
    isAnimatingRef.current = false;
  }, [animateLeaf, closeBookCompletely, syncStep]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isAnimatingRef.current) return;
      const step = currentStepRef.current;

      if (e.key === 'ArrowRight' || e.key === ' ') {
        if (step === 0) {
          e.preventDefault();
          void openCover();
        } else if (step < totalSteps) {
          e.preventDefault();
          void nextPage();
        }
      } else if (e.key === 'ArrowLeft') {
        if (step > 0) {
          e.preventDefault();
          void prevPage();
        }
      } else if (e.key === 'Escape') {
        if (step > 0) {
          e.preventDefault();
          void closeBookCompletely();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeBookCompletely, nextPage, openCover, prevPage, totalSteps]);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    if (isAnimatingRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        if (currentStepRef.current === 0) {
          void openCover();
        } else {
          void nextPage();
        }
      } else if (currentStepRef.current > 0) {
        void prevPage();
      }
    }
  };

  const hintMessage =
    currentStep === 0
      ? 'Toca la portada para abrir el libro'
      : currentStep < totalSteps
        ? `Página ${currentStep} de ${totalSteps} · Borde derecho avanza · Izquierdo retrocede`
        : `Página ${currentStep} de ${totalSteps} · Toca ↺ o la esquina superior izquierda para cerrar`;

  const lastPage = BOOK_PAGES[BOOK_PAGES.length - 1];
  const movableLeaves = BOOK_PAGES.slice(0, BOOK_PAGES.length - 1);

  return (
    <main className="app-shell">
      <header className="top-controls" aria-live="polite">
        <button
          id="btnCloseBook"
          className={`btn-pill btn-close-book${currentStep > 0 ? ' is-visible' : ''}`}
          type="button"
          hidden={!closeButtonMounted && currentStep === 0}
          aria-label="Cerrar libro y volver a la portada"
          onClick={() => void closeBookCompletely()}
        >
          <span className="btn-icon" aria-hidden="true">
            ↺
          </span>
          <span>Cerrar libro</span>
        </button>
      </header>

      <section className="scene" aria-label="Libro interactivo de recuerdos">
        <div
          id="book"
          ref={bookRef}
          className="book"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div id="bookShadow" className="book-shadow" aria-hidden="true" />
          <div className="book-base-left" aria-hidden="true" />

          <div id="dynamicPagesMount">
            <div className="book-base-right page-paper">
              <div className="page-stack-edge" aria-hidden="true" />
              <div className="page-surface">
                <PageContent page={lastPage} />
                <div className="spine-shadow-right" aria-hidden="true" />
                <div
                  ref={baseRightShadowRef}
                  className="under-page-shadow"
                  aria-hidden="true"
                />
              </div>
            </div>

            {movableLeaves
              .map((page, index) => ({page, leafNumber: index + 1}))
              .reverse()
              .map(({page, leafNumber}) => (
                <div
                  key={page.id}
                  ref={(el) => {
                    leafRefs.current[leafNumber] = el;
                  }}
                  className="leaf leaf-paper"
                  data-leaf={leafNumber}
                >
                  <div className="face face-front">
                    <div className="face-inner page-paper">
                      <PageContent page={page} />
                      <div className="spine-shadow-right" aria-hidden="true" />
                      <div className="curl-light" aria-hidden="true" />
                      <div className="under-page-shadow" aria-hidden="true" />
                      <button
                        className="edge-hotspot edge-hotspot-right"
                        type="button"
                        aria-label="Pasar página"
                        title="Pasar página"
                        onClick={() => void nextPage()}
                      />
                    </div>
                  </div>
                  <div className="face face-back">
                    <div className="face-inner paper-reverse">
                      <div className="paper-reverse-grain" aria-hidden="true" />
                      <div className="paper-ghost-bleed" aria-hidden="true" />
                      <div className="spine-shadow-left" aria-hidden="true" />
                      <div className="curl-light-back" aria-hidden="true" />
                      <button
                        className="corner-close-hotspot"
                        type="button"
                        aria-label="Cerrar libro completo"
                        title="Cerrar libro"
                        onClick={(e) => {
                          e.stopPropagation();
                          void closeBookCompletely();
                        }}
                      />
                      <button
                        className="edge-hotspot edge-hotspot-left"
                        type="button"
                        aria-label="Regresar a la página anterior"
                        title="Página anterior"
                        onClick={() => void prevPage()}
                      />
                    </div>
                  </div>
                </div>
              ))}
          </div>

          <div
            id="leafCover"
            ref={(el) => {
              leafRefs.current[0] = el;
            }}
            className="leaf leaf-cover"
            data-leaf={0}
          >
            <div className="face face-front">
              <div className="face-inner cover-front">
                <img
                  id="imgCover"
                  ref={coverImgRef}
                  src={COVER_IMAGE}
                  alt={COVER_ALT}
                  draggable={false}
                  onLoad={syncAspectRatioFromCover}
                />
                <div className="cover-spine-crease" aria-hidden="true" />
                <div className="curl-light cover-sheen" aria-hidden="true" />
                <button
                  id="hitOpenCover"
                  className="cover-hotspot"
                  type="button"
                  aria-label="Abrir libro"
                  onClick={() => void openCover()}
                />
              </div>
            </div>

            <div className="face face-back">
              <div className="face-inner cover-inside">
                <div className="endpaper-frame" aria-hidden="true" />
                <div className="spine-shadow-left" aria-hidden="true" />
                <div className="curl-light-back" aria-hidden="true" />
                <button
                  className="corner-close-hotspot"
                  type="button"
                  aria-label="Cerrar libro"
                  title="Cerrar libro"
                  onClick={(e) => {
                    e.stopPropagation();
                    void closeBookCompletely();
                  }}
                />
                <button
                  className="edge-hotspot edge-hotspot-left"
                  type="button"
                  aria-label="Volver a la portada"
                  title="Cerrar libro"
                  onClick={() => void prevPage()}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="bottom-hint" aria-live="polite">
        <p id="hintText" className="hint-text">
          {hintMessage}
        </p>
        <div id="pageDots" className="page-dots" aria-hidden="true">
          {Array.from({length: totalSteps + 1}, (_, step) => (
            <span
              key={step}
              className={`dot${step === currentStep ? ' is-active' : ''}`}
              data-step={step}
            />
          ))}
        </div>
      </footer>
    </main>
  );
}
