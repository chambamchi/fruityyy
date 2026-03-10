// ===============================
// DOM SELECTION
// ===============================

// Select the form element
const fruitForm = document.querySelector("#inputSection form");

// Select the list to display fruit images
const fruitList = document.querySelector("#fruitSection ul");

// Select paragraph showing total calories
const fruitNutrition = document.querySelector("#nutritionSection p");


// ===============================
// GLOBAL STATE
// ===============================

// Running total of calories
let cal = 0;

// OLD METHOD (no longer used)
// const fruitCal = {};
// We no longer use this object because calories are now stored
// directly on each image element using dataset.
// This prevents duplicate fruit overwrite issues and NaN bugs.


// Pixabay API key
const apiKey = "54809894-da233792c4aa707f9d3965c21";


// ===============================
// EVENT LISTENER
// ===============================

fruitForm.addEventListener("submit", extractFruit);


// ===============================
// FORM SUBMISSION HANDLER
// ===============================

function extractFruit(e) {

    e.preventDefault(); // Prevent page reload

    // Trim spaces and normalize case to prevent API 404 issues
    const fruitName = e.target.fruit.value.trim().toLowerCase();

    // Guard against empty input
    if (!fruitName) {
        console.log("No fruit entered");
        return;
    }

    fetchFruitData(fruitName);

    e.target.fruit.value = ""; // Clear input
}



// ===============================
// FETCH DATA FROM APIs
// ===============================

async function fetchFruitData(fruit) {

    try {

        // Fetch both APIs in parallel for better performance
        const [respData, respImg] = await Promise.all([
            fetch(`https://fruit-api-5v0j.onrender.com/fruits/${fruit}`),
            fetch(`https://pixabay.com/api/?q=${fruit}+fruit&key=${apiKey}`)
        ]);

        // Proper error handling
        if (!respData.ok) {
            throw new Error("Fruit not found in nutrition API");
        }

        if (!respImg.ok) {
            throw new Error("Image API request failed");
        }

        const data = await respData.json();
        const imgData = await respImg.json();

        addFruit(data, imgData);

    } catch (error) {

        console.log("Fetch error:", error.message);

        // Display error message to user
        fruitNutrition.textContent = "Error: " + error.message;
    }
}



// ===============================
// ADD FRUIT TO PAGE
// ===============================

function addFruit(fruit, fruitImg) {

    const img = document.createElement("img");

    img.classList.add("fruits");

    img.alt = fruit.name;

    // Safe image handling (prevents crash if no hits returned)
    if (fruitImg.hits && fruitImg.hits.length > 0) {
        img.src = fruitImg.hits[0].previewURL;
    } else {
        img.src = "https://via.placeholder.com/150?text=No+Image";
    }

    // NEW METHOD: store calories directly on the image element
    img.dataset.calories = fruit.nutritions.calories;

    img.addEventListener("click", removeFruit, { once: true });

    fruitList.appendChild(img);

    // OLD METHOD (no longer used)
    // fruitCal[fruit.name] = fruit.nutritions.calories;
    // This caused duplicate fruit overwrite issues.

    // Add fruit calories to total
    cal += fruit.nutritions.calories;

    fruitNutrition.textContent = "Total Calories: " + cal;
}



// ===============================
// REMOVE FRUIT
// ===============================

function removeFruit(e) {

    // OLD METHOD (no longer used)
    // const fruitName = e.target.alt;
    // cal -= fruitCal[fruitName];
    // delete fruitCal[fruitName];
    // This caused NaN when duplicates were removed.

    // NEW METHOD: read calories directly from image dataset
    const calories = Number(e.target.dataset.calories);

    cal -= calories;

    // Prevent negative totals (defensive safeguard)
    if (cal < 0) cal = 0;

    fruitNutrition.textContent = "Total Calories: " + cal;

    e.target.remove();
}