let twRawHeight = 510;
let igRawHeight = 650;

function scaleSocialEmbeds() {
  const twBox = document.querySelector('.twitterborder');
  const twFrame = document.getElementById('x-tweet-frame');
  const igBox = document.querySelector('.instagramborder');
  const igFrame = document.getElementById('instagram-embed-0');

  let renderedTwHeight = 0;

  // 1. Scale X (#x-tweet-frame) to 100% of .twitterborder width
  if (twBox && twFrame) {
    const boxWidth = twBox.clientWidth;
    const baseWidth = 550;
    if (boxWidth > 0) {
      const scale = boxWidth / baseWidth;
      renderedTwHeight = Math.ceil(twRawHeight * scale);

      twFrame.style.setProperty('width', `${baseWidth}px`, 'important');
      twFrame.style.setProperty('min-width', `${baseWidth}px`, 'important');
      twFrame.style.setProperty('max-width', 'none', 'important');
      twFrame.style.setProperty('height', `${twRawHeight}px`, 'important');
      twFrame.style.setProperty('transform-origin', 'top left', 'important');
      twFrame.style.setProperty('transform', `scale(${scale})`, 'important');

      twBox.style.height = `${renderedTwHeight}px`;
    }
  }

  // 2. Scale Instagram (#instagram-embed-0) to match X's height on desktop, or 100% width on mobile
  if (igBox && igFrame) {
    const boxWidth = igBox.clientWidth;
    const baseWidth = 540;
    if (boxWidth > 0) {
      const widthScale = boxWidth / baseWidth;
      const naturalScaledHeight = Math.ceil(igRawHeight * widthScale);

      const targetHeight = (window.innerWidth > 1140 && renderedTwHeight > 200)
        ? renderedTwHeight
        : naturalScaledHeight;

      const scale = targetHeight / igRawHeight;
      const scaledWidth = baseWidth * scale;
      const leftOffset = Math.max(0, (boxWidth - scaledWidth) / 2);

      igFrame.style.setProperty('width', `${baseWidth}px`, 'important');
      igFrame.style.setProperty('min-width', `${baseWidth}px`, 'important');
      igFrame.style.setProperty('max-width', 'none', 'important');
      igFrame.style.setProperty('height', `${igRawHeight}px`, 'important');
      igFrame.style.setProperty('position', 'absolute', 'important');
      igFrame.style.setProperty('top', '0', 'important');
      igFrame.style.setProperty('left', `${leftOffset}px`, 'important');
      igFrame.style.setProperty('transform-origin', 'top left', 'important');
      igFrame.style.setProperty('transform', `scale(${scale})`, 'important');

      igBox.style.height = `${targetHeight}px`;
    }
  }
}

// Listen for postMessage height updates from X and Instagram
window.addEventListener('message', (event) => {
  if (typeof event.origin !== 'string') return;
  try {
    const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;

    if (event.origin.includes('instagram.com') && data?.details?.height) {
      const h = Number(data.details.height);
      if (h > 200) {
        igRawHeight = h;
        scaleSocialEmbeds();
      }
    }

    if (event.origin.includes('twitter.com') || event.origin.includes('x.com')) {
      const h = Number(data?.['twttr.embed']?.params?.[0]?.height || data?.height);
      if (h > 200) {
        twRawHeight = h;
        scaleSocialEmbeds();
      }
    }
  } catch (_) {}
});

window.addEventListener('resize', scaleSocialEmbeds);
window.addEventListener('load', scaleSocialEmbeds);

document.addEventListener('DOMContentLoaded', () => {
  scaleSocialEmbeds();
  setTimeout(scaleSocialEmbeds, 500);
  setTimeout(scaleSocialEmbeds, 1500);
  setTimeout(scaleSocialEmbeds, 3000);
});
