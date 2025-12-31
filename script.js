// ====== PHẦN WEB XIN LỖI ======
const btnNo = document.getElementById("btnNo");
const btnYes = document.getElementById("btnYes");
const toast = document.getElementById("toast");
const row = document.querySelector(".btn-row");

const TARGET_URL = "https://dung09-daries.github.io/tamthu/";

function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 1000);
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function moveNoButton() {
  if (!btnNo || !row) return;

  // đổi sang absolute để chạy trong vùng .btn-row
  if (getComputedStyle(btnNo).position !== "absolute") {
    const r = btnNo.getBoundingClientRect();
    const rr = row.getBoundingClientRect();
    btnNo.style.position = "absolute";
    btnNo.style.left = `${r.left - rr.left}px`;
    btnNo.style.top  = `${r.top  - rr.top }px`;
  }

  const rr = row.getBoundingClientRect();
  const br = btnNo.getBoundingClientRect();

  const maxX = rr.width - br.width;
  const maxY = rr.height - br.height;

  const x = Math.random() * maxX;
  const y = Math.random() * maxY;

  btnNo.style.left = `${clamp(x, 0, maxX)}px`;
  btnNo.style.top  = `${clamp(y, 0, maxY)}px`;

  showToast("Hong cho chọn 😼");
}

if (btnNo) {
  btnNo.addEventListener("mouseenter", moveNoButton);
  btnNo.addEventListener("touchstart", (e) => { e.preventDefault(); moveNoButton(); }, { passive: false });
  btnNo.addEventListener("click", moveNoButton);
}

if (btnYes) {
  btnYes.addEventListener("click", () => {
    window.location.href = TARGET_URL; // mở liền
  });
}

// ====== PHẦN NHẠC YOUTUBE (BẮT ĐẦU TỪ 1:35) ======
const btnSound = document.getElementById("btnSound");
const VIDEO_ID = "rIXhXaQ8tiM";
const START_AT = 95; // 1:35
let player;

function enableSound() {
  if (player && typeof player.unMute === "function") {
    player.unMute();
    player.setVolume(100);
  }
  if (btnSound) btnSound.hidden = true;
}

// Bắt buộc đúng tên callback này cho YouTube IFrame API
window.onYouTubeIframeAPIReady = function () {
  player = new YT.Player("ytPlayer", {
    videoId: VIDEO_ID,
    playerVars: {
      autoplay: 1,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      loop: 1,
      playlist: VIDEO_ID, // cần để loop
      playsinline: 1,
      rel: 0,
      mute: 1 // autoplay thường chỉ chạy nếu mute
    },
    events: {
      onReady: (e) => {
        // chạy ngay (mute) và nhảy tới 1:35
        e.target.playVideo();
        e.target.seekTo(START_AT, true);

        // hiện nút bật tiếng nếu cần
        if (btnSound) btnSound.hidden = false;
      },
      onStateChange: (e) => {
        // kết thúc -> phát lại từ 1:35
        if (e.data === YT.PlayerState.ENDED) {
          e.target.seekTo(START_AT, true);
          e.target.playVideo();
        }

        // đề phòng load chậm: đang play nhưng chưa nhảy -> ép nhảy về START_AT
        if (e.data === YT.PlayerState.PLAYING) {
          const t = e.target.getCurrentTime();
          if (t < START_AT - 1) e.target.seekTo(START_AT, true);
        }
      }
    }
  });
};

// Trình duyệt yêu cầu “user gesture” để phát có tiếng → chạm 1 lần là bật tiếng
document.addEventListener("click", enableSound, { once: true });
document.addEventListener("touchstart", enableSound, { once: true });

if (btnSound) {
  btnSound.addEventListener("click", (e) => {
    e.preventDefault();
    enableSound();
  });
}
