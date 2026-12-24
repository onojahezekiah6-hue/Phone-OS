const video = document.getElementById("video");
const canvas = document.getElementById("canvas");
const placeholder = document.getElementById("placeholder");

const startCameraBtn = document.getElementById("startCamera");
const captureBtn = document.getElementById("capture");
const switchCameraBtn = document.getElementById("switchCamera");
const flashBtn = document.getElementById("flash");

const gallery = document.getElementById("gallery");
const galleryToggle = document.getElementById("galleryToggle");
const closeGalleryBtn = document.getElementById("closeGallery");
const photoGrid = document.getElementById("photoGrid");

const cameraLabel = document.querySelector(".camera-label");
const message = document.getElementById("message");

let stream = null;
let facingMode = "environment";
let isMirrored = false;
let flashEnabled = false;
let photos = [];

// Display a temporary message
function showMessage(text) {
    message.textContent = text;

    setTimeout(() => {
        message.textContent = "";
    }, 3000);
}

// Start the camera
async function startCamera() {
    if (!navigator.mediaDevices?.getUserMedia) {
        showMessage("Camera requires HTTPS or localhost.");
        return;
    }

    stopCamera();

    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: { ideal: facingMode },
                width: { ideal: 1920 },
                height: { ideal: 1080 }
            },
            audio: false
        });

        video.srcObject = stream;
        await video.play();

        video.style.display = "block";
        placeholder.style.display = "none";
        cameraLabel.style.display = "block";
        captureBtn.disabled = false;

        const track = stream.getVideoTracks()[0];
        const settings = track.getSettings?.() || {};
        isMirrored = settings.facingMode
            ? settings.facingMode === "user"
            : facingMode === "user";
        video.classList.toggle("mirrored", isMirrored);
        const capabilities = track.getCapabilities?.() || {};

        flashBtn.disabled = !capabilities.torch;
        flashEnabled = false;
        flashBtn.style.background = "#252a39";

        showMessage("Camera ready!");

    } catch (error) {
        console.error("Camera error:", error);

        let text = "Unable to open camera.";

        if (error.name === "NotAllowedError") {
            text = "Please allow camera permission.";
        } else if (error.name === "NotFoundError") {
            text = "No suitable camera was found.";
        } else if (error.name === "NotReadableError") {
            text = "Camera is busy in another app.";
        } else if (error.name === "OverconstrainedError") {
            text = "Requested camera settings are unavailable.";
        }

        showMessage(text);
        stopCamera();
    }
}

// Stop the camera and release it
function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        stream = null;
    }

    video.srcObject = null;
    isMirrored = false;
    video.classList.remove("mirrored");
    video.style.display = "none";
    placeholder.style.display = "flex";
    cameraLabel.style.display = "none";
    captureBtn.disabled = true;
    flashBtn.disabled = false;
    flashEnabled = false;
    flashBtn.style.background = "#252a39";
}

// Capture a photograph
function takePhoto() {
    if (!stream || !video.videoWidth) {
        showMessage("Start the camera first.");
        return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (isMirrored) {
        context.translate(canvas.width, 0);
        context.scale(-1, 1);
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    context.setTransform(1, 0, 0, 1, 0, 0);

    const photo = canvas.toDataURL("image/jpeg", 0.95);

    photos.unshift({
        id: Date.now() + Math.random(),
        image: photo
    });

    renderGallery();
    showMessage("Photo captured successfully! 📸");
}

// Display photographs in the gallery
function renderGallery() {
    photoGrid.innerHTML = "";

    if (photos.length === 0) {
        photoGrid.innerHTML =
            '<p class="empty-gallery">No photos yet.</p>';
        return;
    }

    photos.forEach((photo, index) => {
        const card = document.createElement("div");
        card.className = "photo-card";

        const img = document.createElement("img");
        img.src = photo.image;
        img.alt = `Captured photo ${index + 1}`;

        const actions = document.createElement("div");
        actions.className = "photo-actions";

        const download = document.createElement("a");
        download.href = photo.image;
        download.download = `snapcam-${index + 1}.jpg`;
        download.textContent = "⬇ Save";

        const remove = document.createElement("button");
        remove.textContent = "🗑 Delete";

        remove.addEventListener("click", () => {
            photos = photos.filter(item => item.id !== photo.id);
            renderGallery();
        });

        actions.append(download, remove);
        card.append(img, actions);
        photoGrid.appendChild(card);
    });
}

// Switch between front and rear cameras
async function switchCamera() {
    facingMode =
        facingMode === "environment" ? "user" : "environment";

    if (stream) {
        await startCamera();
    }
}

// Toggle the camera torch where supported
async function toggleFlash() {
    if (!stream) {
        showMessage("Start the camera first.");
        return;
    }

    const track = stream.getVideoTracks()[0];
    const capabilities = track.getCapabilities?.() || {};

    if (!capabilities.torch) {
        showMessage("Flash is not supported by this camera.");
        return;
    }

    try {
        flashEnabled = !flashEnabled;

        await track.applyConstraints({
            advanced: [{ torch: flashEnabled }]
        });

        flashBtn.style.background =
            flashEnabled ? "#675cff" : "#252a39";

    } catch (error) {
        flashEnabled = false;
        showMessage("Unable to change flash setting.");
    }
}

// Button events
startCameraBtn.addEventListener("click", startCamera);
captureBtn.addEventListener("click", takePhoto);
switchCameraBtn.addEventListener("click", switchCamera);
flashBtn.addEventListener("click", toggleFlash);

galleryToggle.addEventListener("click", () => {
    gallery.classList.add("open");
});

closeGalleryBtn.addEventListener("click", () => {
    gallery.classList.remove("open");
});

// Initial gallery display
renderGallery();
