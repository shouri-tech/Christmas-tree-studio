// ========================================
// CHRISTMAS TREE STUDIO
// DRAG, DROP AND DECORATION EDITOR
// ========================================

const svg = document.getElementById("tree-svg");
const decorationLayer = document.getElementById("tree-decorations");
const roomScene = document.getElementById("room-scene");

const decorationButtons = document.querySelectorAll("[data-decoration]");

const editor = document.getElementById("decoration-editor");
const editorHint = document.getElementById("editor-hint");
const colorInput = document.getElementById("decoration-color");
const sizeInput = document.getElementById("decoration-size");
const sizeValue = document.getElementById("size-value");
const rotationInput = document.getElementById("decoration-rotation");
const rotationValue = document.getElementById("rotation-value");
const deleteButton = document.getElementById("delete-decoration");

const colours = ["#ff5364", "#ffd45e", "#55b9ef", "#ed79bd", "#ffffff"];
const SVG_NS = "http://www.w3.org/2000/svg";

let decorations = [];
let selectedDecoration = null;
let activeDrag = null;
let dragGhost = null;


// ========================================
// SVG HELPERS
// ========================================

function createElement(tag, attributes = {}) {
    const element = document.createElementNS(SVG_NS, tag);

    Object.entries(attributes).forEach(([key, value]) => {
        element.setAttribute(key, value);
    });

    return element;
}


function updateDecorationTransform(decoration) {
    decoration.element.setAttribute(
        "transform",
        `translate(${decoration.x} ${decoration.y}) rotate(${decoration.rotation}) scale(${decoration.scale})`
    );
}


// ========================================
// SELECTION
// ========================================

function selectDecoration(decoration) {

    if (selectedDecoration) {
        selectedDecoration.element.classList.remove("selected");
    }

    selectedDecoration = decoration;

    if (!decoration) {
        editor.hidden = true;
        return;
    }

    decoration.element.classList.add("selected");
    editor.hidden = false;

    editorHint.textContent =
        `Editing: ${decoration.type.charAt(0).toUpperCase()}${decoration.type.slice(1)}`;

    colorInput.disabled = false;

    colorInput.value = decoration.color;

    sizeInput.value = decoration.scale;
    sizeValue.textContent = `${decoration.scale.toFixed(1)}×`;

    rotationInput.value = decoration.rotation;
    rotationValue.textContent = `${decoration.rotation}°`;
}


function clearSelection() {
    selectDecoration(null);
}


// ========================================
// CHANGE DECORATION COLOUR
// ========================================

function setDecorationColor(decoration, color) {

    if (decoration.type === "candy-cane") return;

    const target = decoration.element.querySelector("[data-color-target]");

    if (!target) return;

    target.setAttribute("fill", color);
    decoration.color = color;
}


// ========================================
// CREATE DECORATIONS
// ========================================

function addDecoration(type, x, y) {

    const group = createElement("g", {
        class: "decoration",
        "data-type": type
    });

    let mainColor = "#ffd45e";


    // STAR
    if (type === "star") {

        mainColor = "#ffd45e";

        const star = createElement("path", {
            d: "M0 -13 L4 -4 L14 -4 L6 3 L9 13 L0 7 L-9 13 L-6 3 L-14 -4 L-4 -4 Z",
            fill: mainColor,
            stroke: "#e5a62c",
            "stroke-width": 2,
            "stroke-linejoin": "round",
            "data-color-target": "true"
        });

        group.appendChild(star);
    }


    // ORNAMENT
    else if (type === "ornament") {

        mainColor = colours[
            Math.floor(Math.random() * colours.length)
        ];

        const cap = createElement("rect", {
            x: -4,
            y: -13,
            width: 8,
            height: 5,
            rx: 2,
            fill: "#d9ad54"
        });

        const ball = createElement("circle", {
            cx: 0,
            cy: 0,
            r: 11,
            fill: mainColor,
            stroke: "#ffffff",
            "stroke-width": 1.5,
            "data-color-target": "true"
        });

        const shine = createElement("ellipse", {
            cx: -4,
            cy: -4,
            rx: 3,
            ry: 5,
            fill: "#ffffff",
            opacity: 0.65
        });

        group.append(cap, ball, shine);
    }


    // BELL
    else if (type === "bell") {

        mainColor = "#f5c64b";

        const bell = createElement("path", {
            d: "M-10 7 Q-8 3 -8 -4 Q-8 -13 0 -13 Q8 -13 8 -4 Q8 3 10 7 Z",
            fill: mainColor,
            stroke: "#d89a27",
            "stroke-width": 2,
            "data-color-target": "true"
        });

        const base = createElement("path", {
            d: "M-11 7 Q0 12 11 7",
            fill: "none",
            stroke: "#b77b24",
            "stroke-width": 3
        });

        const clapper = createElement("circle", {
            cx: 0,
            cy: 12,
            r: 3,
            fill: "#d89a27"
        });

        group.append(bell, base, clapper);
    }


    // RIBBON
    else if (type === "ribbon") {

        mainColor = "#ef5366";

        const bow = createElement("path", {
            d: "M0 0 Q-22 -20 -20 -2 Q-17 10 0 3 Q17 10 20 -2 Q22 -20 0 0 Z",
            fill: mainColor,
            stroke: "#c9364c",
            "stroke-width": 2,
            "data-color-target": "true"
        });

        const knot = createElement("circle", {
            cx: 0,
            cy: 0,
            r: 5,
            fill: "#ffd45e"
        });

        group.append(bow, knot);
    }



    // POSITION
    group.setAttribute("transform", `translate(${x} ${y})`);

    decorationLayer.appendChild(group);


    // REGISTER DECORATION
    const decoration = {
        type,
        x,
        y,
        scale: 1,
        rotation: 0,
        color: mainColor,
        element: group
    };

    decorations.push(decoration);


    // MOVE AND SELECT
    group.addEventListener("pointerdown", (event) => {

        event.preventDefault();
        event.stopPropagation();

        selectDecoration(decoration);

        activeDrag = {
            mode: "move",
            decoration,
            pointerId: event.pointerId
        };

        group.classList.add("being-dragged");
    });

    return decoration;
}


// ========================================
// EDITOR CONTROLS
// ========================================

colorInput.addEventListener("input", () => {

    if (selectedDecoration) {
        setDecorationColor(selectedDecoration, colorInput.value);
    }
});


sizeInput.addEventListener("input", () => {

    if (!selectedDecoration) return;

    selectedDecoration.scale = Number(sizeInput.value);

    sizeValue.textContent =
        `${selectedDecoration.scale.toFixed(1)}×`;

    updateDecorationTransform(selectedDecoration);
});


rotationInput.addEventListener("input", () => {

    if (!selectedDecoration) return;

    selectedDecoration.rotation = Number(rotationInput.value);

    rotationValue.textContent =
        `${selectedDecoration.rotation}°`;

    updateDecorationTransform(selectedDecoration);
});


deleteButton.addEventListener("click", () => {

    if (!selectedDecoration) return;

    selectedDecoration.element.remove();

    decorations = decorations.filter(
        item => item !== selectedDecoration
    );

    clearSelection();
});


// ========================================
// CLEAR SELECTION ON EMPTY SVG SPACE
// ========================================

svg.addEventListener("pointerdown", (event) => {

    if (
        event.target === svg ||
        event.target.closest("#tree-decorations") === null
    ) {
        clearSelection();
    }
});


// ========================================
// CONVERT MOUSE POSITION TO SVG POSITION
// ========================================

function getSVGPosition(clientX, clientY) {

    const point = svg.createSVGPoint();

    point.x = clientX;
    point.y = clientY;

    const matrix = svg.getScreenCTM();

    if (!matrix) return null;

    const transformedPoint = point.matrixTransform(
        matrix.inverse()
    );

    return {
        x: transformedPoint.x,
        y: transformedPoint.y
    };
}


// ========================================
// CHECK IF POSITION IS ON TREE
// ========================================

function isInsideTree(x, y) {

    return (
        x > 45 &&
        x < 355 &&
        y > 10 &&
        y < 430
    );
}


// ========================================
// DRAG GHOST
// ========================================

function createGhost(type, x, y) {

    dragGhost = document.createElement("div");

    dragGhost.className = "decoration-ghost";

    const icons = {
        star: "⭐",
        ornament: "🔴",
        bell: "🔔",
        ribbon: "🎀"
    };

    dragGhost.textContent = icons[type] || "🎄";

    document.body.appendChild(dragGhost);

    moveGhost(x, y);
}


function moveGhost(x, y) {

    if (!dragGhost) return;

    dragGhost.style.left = `${x}px`;
    dragGhost.style.top = `${y}px`;
}


function removeGhost() {

    if (dragGhost) {
        dragGhost.remove();
        dragGhost = null;
    }
}


// ========================================
// DRAG FROM DECORATION PANEL
// ========================================

decorationButtons.forEach(button => {

    button.addEventListener("pointerdown", (event) => {

        event.preventDefault();

        const type = button.dataset.decoration;

        activeDrag = {
            mode: "create",
            type,
            pointerId: event.pointerId
        };

        createGhost(
            type,
            event.clientX,
            event.clientY
        );
    });
});


// ========================================
// GLOBAL POINTER MOVEMENT
// ========================================

window.addEventListener("pointermove", (event) => {

    if (!activeDrag) return;

    if (activeDrag.pointerId !== event.pointerId) return;

    if (activeDrag.mode === "create") {

        moveGhost(event.clientX, event.clientY);
    }

    if (activeDrag.mode === "move") {

        const position = getSVGPosition(
            event.clientX,
            event.clientY
        );

        if (!position) return;

        const decoration = activeDrag.decoration;

        decoration.x = position.x;
        decoration.y = position.y;

        updateDecorationTransform(decoration);
    }
});


// ========================================
// FINISH DRAGGING
// ========================================

window.addEventListener("pointerup", (event) => {

    if (!activeDrag) return;

    if (activeDrag.pointerId !== event.pointerId) return;


    if (activeDrag.mode === "create") {

        const position = getSVGPosition(
            event.clientX,
            event.clientY
        );

        if (
            position &&
            isInsideTree(position.x, position.y)
        ) {

            const newDecoration = addDecoration(
                activeDrag.type,
                position.x,
                position.y
            );

            if (newDecoration) {
                selectDecoration(newDecoration);
            }
        }

        removeGhost();
    }


    if (activeDrag.mode === "move") {

        activeDrag.decoration.element.classList.remove(
            "being-dragged"
        );
    }

    activeDrag = null;
});


// ========================================
// CANCEL DRAGGING
// ========================================

window.addEventListener("pointercancel", () => {

    if (activeDrag?.mode === "move") {

        activeDrag.decoration.element.classList.remove(
            "being-dragged"
        );
    }

    activeDrag = null;

    removeGhost();
});


// ========================================
// TREE LIGHTING
// ========================================

const lightingToggle = document.getElementById("tree-lights");

if (lightingToggle) {

    lightingToggle.addEventListener("change", () => {

        svg.classList.toggle(
            "lights-on",
            lightingToggle.checked
        );
    });
}


// ========================================
// RANDOMIZE DECORATIONS
// ========================================

function randomizeDecorations() {

    // Remove previous decorations
    decorations.forEach(decoration => {
        decoration.element.remove();
    });

    decorations = [];
    clearSelection();

    const types = ["ornament", "bell", "ribbon", "star"];

    const christmasColors = [
        "#e63946",
        "#ffd700",
        "#ffffff",
        "#4da6ff",
        "#d98cff",
        "#ff8c42",
        "#f5a6c8",
        "#43b879"
    ];

    // Carefully distributed positions following the tree shape
    const rows = [
        { y: 125, x: [185, 215] },
        { y: 160, x: [165, 200, 235] },
        { y: 195, x: [145, 180, 220, 255] },
        { y: 230, x: [135, 170, 205, 240, 265] },
        { y: 265, x: [120, 160, 200, 240, 280] },
        { y: 300, x: [105, 150, 195, 240, 295] },
        { y: 335, x: [90, 135, 180, 225, 270, 310] },
        { y: 370, x: [75, 125, 175, 225, 275, 325] }
    ];

    rows.forEach(row => {

        // Shuffle positions within each row
        const shuffledPositions = [...row.x].sort(
            () => Math.random() - 0.5
        );

        shuffledPositions.forEach(x => {

            const type = types[
                Math.floor(Math.random() * types.length)
            ];

            const decoration = addDecoration(
                type,
                x + (Math.random() * 6 - 3),
                row.y + (Math.random() * 6 - 3)
            );

            // Random Christmas colour
            const color = christmasColors[
                Math.floor(Math.random() * christmasColors.length)
            ];

            setDecorationColor(decoration, color);

            // Slight size variation
            const scale = 0.65 + Math.random() * 0.25;

            // Slight rotation
            const rotation = Math.floor(Math.random() * 25) - 12;

            decoration.scale = scale;
            decoration.rotation = rotation;

            decoration.element.setAttribute(
                "transform",
                `translate(${decoration.x} ${decoration.y}) rotate(${rotation}) scale(${scale})`
            );
        });
    });
}


// ========================================
// CLEAR ALL DECORATIONS
// ========================================

function clearDecorations() {

    decorations.forEach(decoration => {
        decoration.element.remove();
    });

    decorations = [];

    clearSelection();
}


// ========================================
// BUTTON CONNECTIONS
// ========================================

const randomizeButton =
    document.getElementById("randomize-btn");

if (randomizeButton) {

    randomizeButton.addEventListener(
        "click",
        randomizeDecorations
    );
}


const clearButton =
    document.getElementById("clear-btn");

if (clearButton) {

    clearButton.addEventListener(
        "click",
        clearDecorations
    );
}


// ========================================
// ROOM PARALLAX EFFECT
// ========================================

// ========================================
// ROOM PARALLAX EFFECT
// ========================================

// ========================================
// ROOM PARALLAX EFFECT
// ========================================

// ========================================
// ROOM PARALLAX EFFECT
// ========================================

// ========================================
// ROOM PARALLAX EFFECT
// ========================================

if (roomScene) {

    const backgroundElements = roomScene.querySelectorAll(
        ".room-window, .fireplace, .wall-decoration"
    );

    const treeElement = roomScene.querySelector(".tree-container");

    roomScene.addEventListener("pointermove", (event) => {

        if (event.pointerType === "touch") return;

        const rect = roomScene.getBoundingClientRect();

        const mouseX =
            (event.clientX - rect.left) / rect.width;

        const mouseY =
            (event.clientY - rect.top) / rect.height;

        const moveX = (mouseX - 0.5) * 8;
        const moveY = (mouseY - 0.5) * 8;

        // Background follows cursor
        backgroundElements.forEach(element => {
            element.style.setProperty("--move-x", `${moveX}px`);
            element.style.setProperty("--move-y", `${moveY}px`);
        });

        // Tree moves opposite to cursor
        if (treeElement) {
            treeElement.style.setProperty("--move-x", `${-moveX}px`);
            treeElement.style.setProperty("--move-y", `${-moveY}px`);
        }
    });

    roomScene.addEventListener("pointerleave", () => {

        [...backgroundElements, treeElement].forEach(element => {
            if (!element) return;

            element.style.setProperty("--move-x", "0px");
            element.style.setProperty("--move-y", "0px");
        });
    });
}


// ========================================
// INITIAL STATE
// ========================================

clearSelection();

console.log("Christmas Tree Studio is ready!");
// CHRISTMAS BACKGROUND MUSIC

// CHRISTMAS BACKGROUND MUSIC

const music = document.getElementById("background-music");
const musicButton = document.getElementById("music-toggle");

musicButton.addEventListener("click", async () => {

    if (music.paused) {

        try {
            await music.play();
            musicButton.textContent = "🔇 Pause Music";

        } catch (error) {
            console.error("Music playback failed:", error);
            alert("Music could not play. Check the MP3 file path and filename.");
        }

    } else {

        music.pause();
        musicButton.textContent = "🎵 Play Music";

    }

});