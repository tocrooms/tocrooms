const STORAGE_KEY = "tocrooms_player_colors";

const DEFAULT_COLORS = {
    head: "#f9a825",
    torso: "#3366cc",
    leftArm: "#f9a825",
    rightArm: "#f9a825",
    leftLeg: "#2b2b2b",
    rightLeg: "#2b2b2b"
};

const PALETTE_GROUPS = [
    {
        name: "Hot Colors",
        colors: [
            "#4a0000", "#800000", "#b71c1c", "#c62828", "#d32f2f", "#d50000", "#e53935", "#ff0000", "#ff1744", "#ff5252",
            "#e64a19", "#f4511e", "#ff5722", "#ff7043", "#ff8a65", "#e65100", "#ef6c00", "#f57c00", "#fb8c00", "#ff9800", "#ffb74d", "#ffb347",
            "#ff6f00", "#ff8f00", "#ffa000", "#ffb300", "#ffc107", "#ffca28", "#ffd700", "#f5cd30", "#f57f17", "#f9a825", "#fbc02d", "#fdd835", "#ffeb3b", "#827717", "#808000",
            "#880e4f", "#ad1457", "#c2185b", "#c51162", "#d81b60", "#e91e63", "#f50057", "#ff006a", "#ff4081", "#ff69b4", "#ff80ab"
        ]
    },
    {
        name: "Cold Colors",
        colors: [
            "#33691e", "#556b2f", "#558b2f", "#689f38", "#7cb342", "#8bc34a", "#afb42b", "#cddc39",
            "#1b5e20", "#2e7d32", "#388e3c", "#43a047", "#4caf50", "#00c853", "#00d471", "#00e676",
            "#004d40", "#00695c", "#00796b", "#00897b", "#009688", "#1de9b6",
            "#006064", "#00838f", "#0097a7", "#00acc1", "#00bcd4", "#80deea",
            "#01579b", "#0277bd", "#0288d1", "#039be5", "#03a9f4", "#0091ea", "#00b0ff", "#80d8ff",
            "#0d47a1", "#1565c0", "#1976d2", "#1e88e5", "#2196f3", "#82b1ff",
            "#1a237e", "#283593", "#303f9f", "#3949ab", "#3f51b5",
            "#311b92", "#4527a0", "#512da8", "#5e35b1", "#673ab7", "#9370db", "#8a2be2",
            "#4a148c", "#6a1b9a", "#7b1fa2", "#8e24aa", "#9c27b0", "#ba55d3", "#da70d6"
        ]
    },
    {
        name: "Skin Tones",
        colors: [
            "#fff0db", "#ffe0bd", "#ffdfc4", "#f0d5be", "#e8beac", "#e0ac69", "#d2996c", "#c68642", "#b49b7f", "#a5693d", "#8d5524", "#77593f", "#5c3818", "#4a2c11", "#3d2314", "#2b170c",
            "#d7ccc8", "#bcaaa4", "#a1887f", "#8d6e63", "#795548", "#6d4c41", "#5d4037", "#4e342e", "#3e2723"
        ]
    },
    {
        name: "Pastel Colors",
        colors: [
            "#ffcdd2", "#ffccbc", "#ffe0b2", "#ffecb3", "#fff8e1", "#fff9c4", "#f1eaaa", "#f0f4c3",
            "#dcedc8", "#c8e6c9", "#b9f6ca", "#b2dfdb", "#b2ebf2", "#b3e5fc", "#bbdefb", "#c5cae9",
            "#d1c4e9", "#e1bee7", "#f8bbd0"
    ]
  },
     {
        name: "Neutrals",
        colors: [
            "#ffffff", "#fafafa", "#f5f5f5", "#eeeeee", "#e0e0e0", "#bdbdbd", "#9e9e9e", "#757575", "#616161", "#424242", "#212121", "#000000",
            "#eceff1", "#cfd8dc", "#b0bec5", "#90a4ae", "#78909c", "#607d8b", "#546e7a", "#455a64", "#37474f", "#263238"
        ]
    }
];


const PALETTE_COLORS = PALETTE_GROUPS.flatMap((group) => group.colors);

const PART_NAMES = {
    head: "Head",
    torso: "Torso",
    leftArm: "Left Arm",
    rightArm: "Right Arm",
    leftLeg: "Left Leg",
    rightLeg: "Right Leg"
};

function getSavedColors() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_COLORS };
        return { ...DEFAULT_COLORS, ...JSON.parse(raw) };
    } catch (e) {
        return { ...DEFAULT_COLORS };
    }
}

function saveColorsToStorage(colors) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(colors));
}