const apiKey = "4uC64njSNlgRFRiAh1bBbxbOsWR1bgt5N0wRno9P";

// Run on page load
window.onload = () => {
    getCurrentImageOfTheDay();
    addSearchHistory();
};

// 1️⃣ FETCH CURRENT IMAGE OF THE DAY
async function getCurrentImageOfTheDay() {
    const currentDate = new Date().toISOString().split("T")[0];
    await fetchImage(currentDate);
}

// 2️⃣ FETCH IMAGE FOR SELECTED DATE
async function getImageOfTheDay(event) {
    event.preventDefault();

    const dateElement = document.getElementById("search-input");
    const date = dateElement.value;
    if (!date) return alert("Please select a date!");
    
    const today = new Date().toISOString().split("T")[0];
    if(date > today){
        alert("Please select a past date");
        dateElement.value = "";
        return;
    }
    
    await fetchImage(date);

    saveSearch(date);
    addSearchHistory();
}

// Helper function for BOTH fetch requests
async function fetchImage(date) {
    try {
        const url = `https://api.nasa.gov/planetary/apod?date=${date}&api_key=${apiKey}`;
        const response = await fetch(url);
        const data = await response.json();

        displayImage(data, date);

    } catch (error) {
        console.error("Error fetching NASA data:", error);
        alert("Failed to fetch NASA image. Try again later.");
    }
}

// Display image + info in UI
function displayImage(data, date) {
    const container = document.getElementById("current-image-container");

    const today = new Date().toISOString().split("T")[0];
    
    let heading = (date === today)
        ? "NASA Picture of the Day"
        : `Picture On ${date}`;

    // FIX: Handle videos
    let mediaElement = "";

    if (data.media_type === "image") {
        mediaElement = `<img src="${data.url}" alt="${data.title}" style="max-width: 100%; margin-top: 10px;" />`;
    } else if (data.media_type === "video") {
        mediaElement = `
            <iframe src="${data.url}" 
                style="width:100%; height:400px; margin-top:10px;" 
                frameborder="0" allowfullscreen>
            </iframe>`;
    } else {
        mediaElement = `<p>Media type unsupported.</p>`;
    }

    container.innerHTML = `
        <h2>${heading}</h2>
        ${mediaElement}
        <h3>${data.title}</h3>
        <p style="margin-top: 10px;">${data.explanation}</p>
    `;
}


// 3️⃣ SAVE SEARCHES TO LOCALSTORAGE
function saveSearch(date) {
    let searches = JSON.parse(localStorage.getItem("searches")) || [];

    // Avoid duplicates
    if (!searches.includes(date)) {
        searches.push(date);
    }

    localStorage.setItem("searches", JSON.stringify(searches));
}

// 4️⃣ LOAD SEARCH HISTORY IN UI
function addSearchHistory() {
    const list = document.getElementById("search-history");
    list.innerHTML = "";

    const searches = JSON.parse(localStorage.getItem("searches")) || [];

    searches.forEach(date => {
        const li = document.createElement("li");
        li.textContent = date;
        li.style.cursor = "pointer";

        // Clicking history item → fetch that date again
        li.addEventListener("click", () => fetchImage(date));

        list.appendChild(li);
    });
}

// Attach event listener to form
const form = document.getElementById("search-form");
form.addEventListener("submit", getImageOfTheDay);
