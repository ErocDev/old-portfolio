import gsap from "gsap";
import selectSrc from "./assets/select.mp3";
import enterSrc from "./assets/enter.mp3";

// The popup after the start screen: explains this is the old portfolio
// and offers a link to the current one. Same controls as the rest of
// the site: W / S (or the arrow keys) move between the two options,
// Enter picks one, Esc continues. The mouse works too.
//
// While it's open it takes every key press for itself (a capturing
// listener that stops the event), so the menu behind it doesn't move.

const selectNoise = new Audio(selectSrc);
selectNoise.volume = 0.2;
const enterNoise = new Audio(enterSrc);
enterNoise.volume = 0.2;

function play(sound) {
  sound.currentTime = 0;
  sound.play();
}

export function showArchiveNotice({ onContinue }) {
  const notice = document.querySelector("#archive-notice");
  const panel = notice.querySelector(".notice-panel");
  const options = [...notice.querySelectorAll(".notice-btn")];
  const continueButton = notice.querySelector("button.notice-btn");
  let selected = 0;
  let closing = false;

  // Highlight and focus one option. Focus follows the highlight, so a
  // screen reader announces the same option that's shown as selected.
  function select(index, { sound = true } = {}) {
    if (index === selected && document.activeElement === options[index]) return;
    selected = index;
    options.forEach((option, i) => option.classList.toggle("is-selected", i === index));
    options[index].focus({ preventScroll: true });
    if (sound) play(selectNoise);
  }

  function close() {
    if (closing) return;
    closing = true;
    window.removeEventListener("keydown", onKey, true);
    play(enterNoise);
    gsap.to(panel, {
      scale: 0.9,
      opacity: 0,
      duration: 0.25,
      ease: "power2.in",
      onComplete: () => {
        notice.hidden = true;
        onContinue();
      },
    });
    gsap.to(notice, { opacity: 0, duration: 0.25 });
  }

  function onKey(e) {
    e.stopImmediatePropagation();
    if (closing) return;
    const key = e.key.toLowerCase();
    if (key === "w" || key === "arrowup") {
      e.preventDefault();
      select((selected + options.length - 1) % options.length);
    } else if (key === "s" || key === "arrowdown" || key === "tab") {
      // Tab cycles between the two as well, so focus can't leave the popup.
      e.preventDefault();
      const step = e.shiftKey ? options.length - 1 : 1;
      select((selected + step) % options.length);
    } else if (key === "enter" || key === " ") {
      e.preventDefault();
      options[selected].click();
    } else if (key === "escape") {
      close();
    }
  }

  options.forEach((option, i) => {
    option.addEventListener("mouseenter", () => {
      if (!closing) select(i);
    });
  });
  continueButton.addEventListener("click", close);
  // The link navigates by itself; just give it the same sound.
  options[0].addEventListener("click", () => play(enterNoise));

  notice.hidden = false;
  window.addEventListener("keydown", onKey, true);
  select(0, { sound: false });

  gsap.from(notice, { opacity: 0, duration: 0.3 });
  gsap.from(panel, {
    scale: 0.6,
    rotation: -6,
    opacity: 0,
    duration: 0.5,
    ease: "back.out(1.7)",
  });
}
