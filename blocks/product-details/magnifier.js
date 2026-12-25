const DEFAULT_ZOOM = 2;
const GALLERY_SELECTOR = '.product-details__gallery';
const SLIDE_SELECTOR = '.pdp-carousel__slide';
const LENS_CLASS = 'product-details__magnifier-lens';
const TARGET_CLASS = 'product-details__magnifier-target';

function supportsHoverMagnifier() {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function createLens() {
  const lens = document.createElement('span');
  lens.className = LENS_CLASS;
  lens.style.pointerEvents = 'none';
  return lens;
}

function getActiveImage(event, gallery) {
  const slide = event.target instanceof Element
    ? event.target.closest(SLIDE_SELECTOR)
    : null;

  if (!slide || !gallery.contains(slide)) {
    return null;
  }

  if (slide.closest('[aria-hidden="true"]')) {
    return null;
  }

  const image = slide.querySelector('img');

  if (!image || !image.complete || !image.naturalWidth) {
    return null;
  }

  const rect = image.getBoundingClientRect();

  if (
    event.clientX < rect.left
    || event.clientX > rect.right
    || event.clientY < rect.top
    || event.clientY > rect.bottom
  ) {
    return null;
  }

  return image;
}

function bindMagnifierToGallery(gallery, zoom) {
  gallery.classList.add(TARGET_CLASS);

  const lens = createLens();
  gallery.appendChild(lens);

  const hideLens = () => {
    lens.style.display = 'none';
  };

  const onMouseMove = (event) => {
    const image = getActiveImage(event, gallery);

    if (!image) {
      hideLens();
      return;
    }

    const source = image.currentSrc || image.src;
    const rect = image.getBoundingClientRect();
    const galleryRect = gallery.getBoundingClientRect();

    if (!source || !rect.width || !rect.height) {
      hideLens();
      return;
    }

    const lensWidth = lens.offsetWidth || 140;
    const lensHeight = lens.offsetHeight || 140;

    const halfWidth = lensWidth / 2;
    const halfHeight = lensHeight / 2;

    const x = clamp(
      event.clientX - rect.left,
      0,
      rect.width,
    );

    const y = clamp(
      event.clientY - rect.top,
      0,
      rect.height,
    );

    const left = clamp(
      x - halfWidth,
      0,
      Math.max(0, rect.width - lensWidth),
    );

    const top = clamp(
      y - halfHeight,
      0,
      Math.max(0, rect.height - lensHeight),
    );

    const offsetX = rect.left - galleryRect.left;
    const offsetY = rect.top - galleryRect.top;

    lens.style.left = `${left + offsetX}px`;
    lens.style.top = `${top + offsetY}px`;

    lens.style.backgroundImage = `url("${source}")`;

    lens.style.backgroundSize = `${
      rect.width * zoom
    }px ${rect.height * zoom}px`;

    lens.style.backgroundPosition = `${
      -(x * zoom - halfWidth)
    }px ${
      -(y * zoom - halfHeight)
    }px`;

    lens.style.display = 'block';
  };

  gallery.addEventListener('mousemove', onMouseMove);
  gallery.addEventListener('mouseleave', hideLens);

  return () => {
    gallery.removeEventListener('mousemove', onMouseMove);
    gallery.removeEventListener('mouseleave', hideLens);
    lens.remove();
    gallery.classList.remove(TARGET_CLASS);
  };
}

export default function initMagnifier(root, options = {}) {
  if (!root || !supportsHoverMagnifier()) {
    return () => {};
  }

  const zoom = Number(options.zoom) > 0
    ? Number(options.zoom)
    : DEFAULT_ZOOM;

  const cleanupFunctions = [];

  root.querySelectorAll(GALLERY_SELECTOR).forEach((gallery) => {
    cleanupFunctions.push(
      bindMagnifierToGallery(gallery, zoom),
    );
  });

  return () => {
    cleanupFunctions.forEach((cleanup) => cleanup());
  };
}