document.addEventListener('DOMContentLoaded', function () {
  var preview = document.getElementById('galerie-preview');
  if (!preview) {
    return;
  }

  var previewInner = preview.querySelector('.galerie-preview__inner');
  var closeButton = preview.querySelector('.galerie-preview__close');
  var backdrop = preview.querySelector('[data-galerie-close]');
  var galleryItems = document.querySelectorAll('.galerie__item');

  function createPreviewMedia(item) {
    var image = item.querySelector('img');
    if (image) {
      var img = document.createElement('img');
      img.src = image.src;
      img.alt = image.alt || '';
      return img;
    }

    var video = item.querySelector('video');
    if (video) {
      var source = video.querySelector('source');
      var src = (source && source.src) || video.currentSrc || video.src;
      if (!src) {
        return null;
      }

      var previewVideo = document.createElement('video');
      previewVideo.src = src;
      previewVideo.controls = true;
      previewVideo.autoplay = true;
      previewVideo.playsInline = true;
      previewVideo.style.maxWidth = '100%';
      previewVideo.style.maxHeight = '100%';
      previewVideo.style.width = 'auto';
      previewVideo.style.height = 'auto';
      return previewVideo;
    }

    return null;
  }

  function openPreview(item) {
    if (!previewInner) {
      return;
    }
    var media = createPreviewMedia(item);
    if (!media) {
      return;
    }

    previewInner.innerHTML = '';
    previewInner.appendChild(media);
    preview.classList.add('is-open');
    preview.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closePreview() {
    preview.classList.remove('is-open');
    preview.setAttribute('aria-hidden', 'true');
    previewInner.innerHTML = '';
    document.body.style.overflow = '';
  }

  galleryItems.forEach(function (item) {
    item.addEventListener('click', function () {
      openPreview(item);
    });
  });

  if (closeButton) {
    closeButton.addEventListener('click', closePreview);
  }

  if (backdrop) {
    backdrop.addEventListener('click', closePreview);
  }

  preview.addEventListener('click', function (event) {
    if (event.target === preview) {
      closePreview();
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && preview.classList.contains('is-open')) {
      closePreview();
    }
  });
});
