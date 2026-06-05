const audio = document.getElementById("audio");
const uploadBtn = document.getElementById("uploadBtn");
const musicInput = document.getElementById("musicInput");
const playlist = document.getElementById("playlist");

const playBtn = document.getElementById("play");
const nextBtn = document.getElementById("next");
const prevBtn = document.getElementById("prev");

const modeBtn = document.getElementById("modeBtn");

const infoBtn = document.getElementById("infoBtn");
const infoPanel = document.getElementById("infoPanel");

const currentTimeLabel = document.getElementById("currentTime");
const durationLabel = document.getElementById("duration");

const slider = document.getElementById("slider");
const progress = document.getElementById("progress");
const thumb = document.getElementById("thumb");

let tracks = [];
let currentTrack = 0;

/*
0 = normal
1 = shuffle
2 = repeat
*/
let playMode = 0;

let dragging = false;

/* =========================
   UPLOAD
========================= */

uploadBtn.addEventListener("click", () => {
    musicInput.click();
});

musicInput.addEventListener("change", (e) => {
    tracks = [...e.target.files];

    playlist.innerHTML = "";

    tracks.forEach((file, index) => {
        const div = document.createElement("div");

        div.className = "song";
        div.textContent = file.name;

        div.addEventListener("click", () => {
            loadTrack(index);
        });

        playlist.appendChild(div);
    });
});

/* =========================
   LOAD TRACK
========================= */

function loadTrack(index) {
    if (!tracks.length) return;

    currentTrack = index;

    const file = tracks[currentTrack];

    audio.pause();

    audio.src = URL.createObjectURL(file);
    audio.load();

    infoPanel.innerHTML = `
        <b>${file.name}</b><br>
        ${(file.size / 1024 / 1024).toFixed(2)} MB
    `;

    audio.oncanplay = () => {
        audio.play().catch(() => {});
    };

    playBtn.innerHTML = "⏸";
}

/* =========================
   PLAY / PAUSE
========================= */

playBtn.addEventListener("click", () => {
    if (!audio.src) return;

    if (audio.paused) {
        audio.play().catch(() => {});
        playBtn.innerHTML = "⏸";
    } else {
        audio.pause();
        playBtn.innerHTML = "▶";
    }
});

/* =========================
   SHUFFLE
========================= */

function randomTrack() {
    if (tracks.length <= 1) return currentTrack;

    let r;

    do {
        r = Math.floor(Math.random() * tracks.length);
    } while (r === currentTrack);

    return r;
}

/* =========================
   NEXT
========================= */

nextBtn.addEventListener("click", () => {
    if (!tracks.length) return;

    if (playMode === 1) {
        loadTrack(randomTrack());
    } else {
        loadTrack((currentTrack + 1) % tracks.length);
    }
});

/* =========================
   PREVIOUS
========================= */

prevBtn.addEventListener("click", () => {
    if (!tracks.length) return;

    if (playMode === 1) {
        loadTrack(randomTrack());
    } else {
        loadTrack(
            (currentTrack - 1 + tracks.length) % tracks.length
        );
    }
});

/* =========================
   PLAY MODE
========================= */

modeBtn.addEventListener("click", () => {
    playMode++;

    if (playMode > 2) {
        playMode = 0;
    }

    if (playMode === 0) {
        modeBtn.innerHTML =
            '<i class="bi bi-arrow-repeat"></i>';

        audio.loop = false;
    }

    if (playMode === 1) {
        modeBtn.innerHTML =
            '<i class="bi bi-shuffle"></i>';

        audio.loop = false;
    }

    if (playMode === 2) {
        modeBtn.innerHTML =
            '<i class="bi bi-repeat"></i>';

        audio.loop = true;
    }
});

/* =========================
   AUDIO ENDED
========================= */

audio.addEventListener("ended", () => {
    if (!tracks.length) return;

    if (playMode === 0) {
        loadTrack((currentTrack + 1) % tracks.length);
    }

    if (playMode === 1) {
        loadTrack(randomTrack());
    }

    // repeat mode handled by audio.loop
});

/* =========================
   SLIDER
========================= */

function updateSlider(percent) {
    percent = Math.max(0, Math.min(100, percent));

    progress.style.width = percent + "%";
    thumb.style.left = percent + "%";
}

function seek(x) {
    const rect = slider.getBoundingClientRect();

    let percent =
        ((x - rect.left) / rect.width) * 100;

    percent = Math.max(
        0,
        Math.min(100, percent)
    );

    updateSlider(percent);

    if (audio.duration) {
        audio.currentTime =
            (percent / 100) * audio.duration;
    }
}

/* Mouse */

slider.addEventListener("mousedown", (e) => {
    dragging = true;
    seek(e.clientX);
});

document.addEventListener("mousemove", (e) => {
    if (dragging) {
        seek(e.clientX);
    }
});

document.addEventListener("mouseup", () => {
    dragging = false;
});

/* Touch */

slider.addEventListener("touchstart", (e) => {
    dragging = true;
    seek(e.touches[0].clientX);
});

document.addEventListener("touchmove", (e) => {
    if (dragging) {
        seek(e.touches[0].clientX);
    }
});

document.addEventListener("touchend", () => {
    dragging = false;
});

/* =========================
   TIME UPDATE
========================= */

audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;

    if (!dragging) {
        updateSlider(
            (audio.currentTime / audio.duration) * 100
        );
    }

    currentTimeLabel.textContent =
        formatTime(audio.currentTime);

    durationLabel.textContent =
        formatTime(audio.duration);
});

function formatTime(time) {
    if (isNaN(time)) {
        return "0:00";
    }

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return (
        minutes +
        ":" +
        String(seconds).padStart(2, "0")
    );
}

/* =========================
   INFO PANEL
========================= */

infoBtn.addEventListener("click", () => {
    infoPanel.classList.toggle("hidden");
});

/* =========================
   INIT
========================= */

updateSlider(0);

/* =========================
   THEME SYSTEM
========================= */

const themeInputs =
    document.querySelectorAll(
        'input[name="theme"]'
    );

function applyTheme(theme) {
    if (theme === "light") {
        document.body.classList.add(
            "light-theme"
        );
    } else {
        document.body.classList.remove(
            "light-theme"
        );
    }

    const input =
        document.querySelector(
            `input[value="${theme}"]`
        );

    if (input) {
        input.checked = true;
    }
}

const savedTheme =
    localStorage.getItem("theme") || "dark";

applyTheme(savedTheme);

themeInputs.forEach((input) => {
    input.addEventListener("change", () => {
        applyTheme(input.value);

        localStorage.setItem(
            "theme",
            input.value
        );
    });
});