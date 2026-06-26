// =============================================
// FreeForAllMusic Player
// =============================================

let player = null;
let playerReady = false;
let isPlaying = false;
let currentSong = 0;

// =============================================
// YouTube API
// =============================================

function onYouTubeIframeAPIReady() {

    player = new YT.Player("player", {

        height: "1",
        width: "1",

     playerVars: {
    autoplay: 1,
    controls: 0,
    rel: 0,
    playsinline: 1,
    enablejsapi: 1,
    origin: window.location.origin
        },

        events: {

            onReady: onPlayerReady,
            onStateChange: onPlayerStateChange

        }

    });

}

window.onYouTubeIframeAPIReady = onYouTubeIframeAPIReady;

// =============================================
// Ready
// =============================================

function onPlayerReady() {

    playerReady = true;

    console.log("✅ Player Ready");

    const volume = document.getElementById("volume");

    if (volume) {

        player.setVolume(Number(volume.value));

    }

}

// =============================================
// Player State
// =============================================

function onPlayerStateChange(event) {

    const playBtn = document.getElementById("playPause");

    if (!playBtn) return;

    if (event.data === YT.PlayerState.PLAYING) {

        isPlaying = true;

        playBtn.innerHTML =
            '<i class="fa-solid fa-pause"></i>';

    }

    if (event.data === YT.PlayerState.PAUSED) {

        isPlaying = false;

        playBtn.innerHTML =
            '<i class="fa-solid fa-play"></i>';

    }

    if (event.data === YT.PlayerState.ENDED) {

        nextSong();

    }

}
// =============================================
// Play Song
// =============================================

function playSong(index) {

    if (!playerReady) {

        console.warn("Player not ready");
        return;

    }

    if (!songs || songs.length === 0) {

        console.warn("No songs found");
        return;

    }

    if (index < 0 || index >= songs.length) {

        console.warn("Invalid index");
        return;

    }

    currentSong = index;

    const song = songs[index];

   console.log(song);
console.log(song.id);
console.log(song.id.videoId)

    // Update Bottom Player

    document.getElementById("cover").src =
        song.snippet.thumbnails.high.url;

    document.getElementById("songTitle").textContent =
        song.snippet.title;

    document.getElementById("artist").textContent =
        song.snippet.channelTitle;

    document.getElementById("currentTime").textContent = "0:00";
    document.getElementById("duration").textContent = "0:00";
    document.getElementById("progress").value = 0;

    // Play Video

  player.stopVideo();

setTimeout(() => {

    player.loadVideoById(song.id.videoId);

    setTimeout(() => {

        player.playVideo();

    }, 300);

}, 100);

}

// Make playSong available to api.js
window.playSong = playSong;
// =============================================
// Play / Pause
// =============================================

document.getElementById("playPause").addEventListener("click", () => {

    if (!playerReady) return;

    const state = player.getPlayerState();

    if (state === YT.PlayerState.PLAYING) {

        player.pauseVideo();

    } else {

        player.playVideo();

    }

});

// =============================================
// Previous
// =============================================

function previousSong() {

    if (!songs || songs.length === 0) return;

    currentSong--;

    if (currentSong < 0) {

        currentSong = songs.length - 1;

    }

    playSong(currentSong);

}

document.getElementById("prev").addEventListener("click", previousSong);

// =============================================
// Next
// =============================================

function nextSong() {

    if (!songs || songs.length === 0) return;

    currentSong++;

    if (currentSong >= songs.length) {

        currentSong = 0;

    }

    playSong(currentSong);

}

document.getElementById("next").addEventListener("click", nextSong);

// =============================================
// Volume
// =============================================

document.getElementById("volume").addEventListener("input", function () {

    if (!playerReady) return;

    player.setVolume(Number(this.value));

});

// =============================================
// Seek
// =============================================

document.getElementById("progress").addEventListener("input", function () {

    if (!playerReady) return;

    const duration = player.getDuration();

    if (!duration || duration <= 0) return;

    const seekTime = (this.value / 100) * duration;

    player.seekTo(seekTime, true);

});
// =============================================
// Format Time
// =============================================

function formatTime(seconds) {

    seconds = Math.floor(seconds);

    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return minutes + ":" + secs.toString().padStart(2, "0");

}

// =============================================
// Update Player
// =============================================

function updatePlayer() {

    if (!playerReady) return;
    if (!player) return;

    const state = player.getPlayerState();

    if (
        state !== YT.PlayerState.PLAYING &&
        state !== YT.PlayerState.PAUSED
    ) return;

    const current = player.getCurrentTime();
    const duration = player.getDuration();

    if (!duration || duration <= 0) return;

    document.getElementById("progress").value =
        (current / duration) * 100;

    document.getElementById("currentTime").textContent =
        formatTime(current);

    document.getElementById("duration").textContent =
        formatTime(duration);

}

// =============================================
// Refresh UI
// =============================================

setInterval(updatePlayer, 250);

// =============================================
// Finished
// =============================================

console.log("✅ player.js loaded");