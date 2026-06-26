// ==========================================
// FreeForAllMusic API
// ==========================================

const API_KEY = "AIzaSyCjwLj5JwpHUIgXwG23BEE-HtnUq0e-lIA";

let songs = [];
// let currentSong = -1;

// ----------------------------
// Search Songs
// ----------------------------

async function searchSongs() {

    const query = document.getElementById("searchBox").value.trim();

    if (!query) return;

    document.getElementById("results").innerHTML =
        "<h2>Searching...</h2>";

    try {

        // Search videos

        const searchURL =
    `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=50&q=${encodeURIComponent(query)}&key=${API_KEY}`;

        const searchRes = await fetch(searchURL);
        const searchData = await searchRes.json();

        if (!searchData.items) {

            document.getElementById("results").innerHTML =
                "<h2>No Songs Found</h2>";

            return;

        }

        // Collect IDs

        const ids = searchData.items
            .map(v => v.id.videoId)
            .join(",");

        // Get embeddable info

        const videosURL =
            `https://www.googleapis.com/youtube/v3/videos?part=status&id=${ids}&key=${API_KEY}`;

        const videosRes = await fetch(videosURL);

        const videosData = await videosRes.json();

        // Keep only embeddable videos

        const embeddable = new Set();

        videosData.items.forEach(v => {

            if (v.status.embeddable) {

                embeddable.add(v.id);

            }

        });

     songs = searchData.items.filter(v =>
    embeddable.has(v.id.videoId)
);

// Keep only the first 20 playable videos
songs = songs.slice(0, 20);

displaySongs();
    }

    catch (err) {

        console.error(err);

        document.getElementById("results").innerHTML =
            "<h2>Something went wrong.</h2>";

    }

}

// ----------------------------

function displaySongs() {

    const results =
        document.getElementById("results");

    results.innerHTML = "";

    if (songs.length === 0) {

        results.innerHTML =
            "<h2>No embeddable songs found.</h2>";

        return;

    }

    songs.forEach((song, index) => {

        results.innerHTML += `

<div class="song-card" onclick="playSong(${index})">

<img src="${song.snippet.thumbnails.high.url}">

<div class="song-info">

<h3>${song.snippet.title}</h3>

<p>${song.snippet.channelTitle}</p>

<div class="card-buttons">

<button class="favBtn"
onclick="event.stopPropagation();toggleFavorite(${index})">

<i class="${
favorites.find(
s=>s.id.videoId===song.id.videoId
)?
'fa-solid fa-heart':
'fa-regular fa-heart'
}"></i>
</button>

</div>

</div>
</div>

`;

    });

}

// ----------------------------

document
.getElementById("searchBtn")
.onclick = searchSongs;

document
.getElementById("searchBox")
.addEventListener("keydown", function(e){

if(e.key==="Enter")
searchSongs();

});
// ===============================
// Favorites
// ===============================

let favorites =
JSON.parse(localStorage.getItem("favorites")) || [];

function toggleFavorite(index){

    const song = songs[index];

    const exists = favorites.find(
        s => s.id.videoId === song.id.videoId
    );

    if(exists){

        favorites = favorites.filter(
            s => s.id.videoId !== song.id.videoId
        );

    }else{

        favorites.push(song);

    }

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    displaySongs();

}