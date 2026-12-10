function createQuickChat(localPlayer, multiplayer) {
    const categories = {
        "Greetings": [
            "Hi", "Hello", "Hey", "Yo!", "Welcome", "Welcome back",
            "Bye", "See ya", "Later!", "Good luck", "Have fun",
            "GG", "Well played", "Good game", "Nice try"
        ],
        "Questions": [
            "How?", "Why?", "What?!", "Where?", "When?", "Who?",
            "Ready?", "Need help?", "What's next?", "Are you sure?",
            "Can you help?", "Any ideas?", "Got a plan?", "Where to?", "What happened?"
        ],
        "Answers": [
            "Yes", "No", "Ok", "Maybe", "I don't know", "No problem",
            "You're welcome", "Thanks!", "Thank you", "Sorry", "Not yet",
            "Almost", "Done!", "Got it", "Understood", "Never mind", "Forget it"
        ],
        "Certainty": [
            "Definitely", "For sure", "100%", "Of course", "No way",
            "Doubt it", "Trust me", "Exactly", "True", "False",
            "I think so", "I don't think so", "Probably", "Impossible", "Without a doubt"
        ],
        "Commands": [
            "Follow me", "Wait", "Look", "Help", "Come here", "Stop!",
            "Let's go!", "One sec", "Hold on", "Go ahead", "Stay here",
            "Run!", "Hide!", "Jump!", "Hurry up!", "Slow down", "Back up", "Spread out"
        ],
        "Strategy": [
            "Attack!", "Defend!", "Retreat!", "Push!", "Fall back!",
            "Cover me", "Flank them", "Stick together", "Split up",
            "Hold the line", "Focus!", "Wait for me", "I'll lead", "Group up"
        ],
        "Directions": [
            "Left", "Right", "Up", "Down", "Front", "Behind",
            "Inside", "Outside", "Over here", "Over there", "North", "South", "East", "West"
        ],
        "Alerts": [
            "Watch out!", "Behind you", "Careful!", "Incoming!", "Danger!",
            "Trap!", "Ambush!", "All clear", "Enemy spotted", "They're coming", "Look up!"
        ],
        "Status": [
            "On my way", "I'm ready", "Not ready", "I'm hit", "Low health",
            "Need healing", "Out of ammo", "I'm stuck", "Lagging!", "AFK / BRB", "I'm back"
        ],
        "Reactions": [
            "Wow", "???", "Nice", "Awesome!", "Cool", "Oops", "My bad",
            "Haha", "LOL", "Noooo!", "Finally!", "What a save!", "Unbelievable!", "Yikes", "Let's gooo!"
        ],
        "Praise": [
            "Great job!", "Amazing!", "You're awesome", "Good work",
            "Nice shot!", "Clutch!", "Legend!", "We did it!", "Teamwork!"
        ]
    };

    const container = document.createElement("div");
    container.id = "chatSystem";
    container.style.position = "fixed";
    container.style.bottom = "14px";
    container.style.left = "14px";
    container.style.zIndex = "2147483647";

    const menu = document.createElement("div");
    menu.id = "quickChatMenu";
    menu.style.display = "none";
    menu.style.flexDirection = "row";
    menu.style.width = "270px";
    menu.style.height = "190px";
    menu.style.background = "#ffffff";

    const tabsBar = document.createElement("div");
    tabsBar.style.display = "flex";
    tabsBar.style.flexDirection = "column";
    tabsBar.style.width = "105px";
    tabsBar.style.height = "100%";
    tabsBar.style.overflowY = "auto";
    tabsBar.style.background = "#eeeeee";

    const phrasesList = document.createElement("div");
    phrasesList.style.display = "flex";
    phrasesList.style.flexDirection = "column";
    phrasesList.style.flex = "1";
    phrasesList.style.height = "100%";
    phrasesList.style.overflowY = "auto";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.textContent = "Chat (C)";
    toggleBtn.style.background = "#ffffff";
    toggleBtn.style.color = "#000000";
    toggleBtn.style.border = "none";
    toggleBtn.style.padding = "8px 12px";
    toggleBtn.style.fontSize = "15px";
    toggleBtn.style.cursor = "pointer";

    function toggleMenu(forceState) {
        mountChat();
        const isOpen = forceState !== undefined ? forceState : menu.style.display === "none";
        menu.style.display = isOpen ? "flex" : "none";
    }

    function sendMessage(phrase) {
        if (!phrase) return;

        if (localPlayer && typeof localPlayer.showChatBubble === "function") {
            localPlayer.showChatBubble(phrase);
        }
        if (multiplayer && typeof multiplayer.sendChatMessage === "function") {
            multiplayer.sendChatMessage(phrase);
        }
        toggleMenu(false);
    }

    function renderCategory(catName) {
        phrasesList.innerHTML = "";
        categories[catName].forEach((phrase) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.textContent = phrase;
            btn.style.background = "#ffffff";
            btn.style.color = "#000000";
            btn.style.border = "none";
            btn.style.padding = "7px 10px";
            btn.style.fontSize = "14px";
            btn.style.textAlign = "left";
            btn.style.cursor = "pointer";
            btn.addEventListener("click", (ev) => {
                ev.stopPropagation();
                sendMessage(phrase);
            });
            phrasesList.appendChild(btn);
        });
    }

    const categoryNames = Object.keys(categories);
    categoryNames.forEach((catName) => {
        const tabBtn = document.createElement("button");
        tabBtn.type = "button";
        tabBtn.textContent = catName;
        tabBtn.style.background = "#eeeeee";
        tabBtn.style.color = "#000000";
        tabBtn.style.border = "none";
        tabBtn.style.padding = "7px 9px";
        tabBtn.style.fontSize = "13px";
        tabBtn.style.textAlign = "left";
        tabBtn.style.cursor = "pointer";
        tabBtn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            renderCategory(catName);
        });
        tabsBar.appendChild(tabBtn);
    });

    if (categoryNames.length > 0) {
        renderCategory(categoryNames[0]);
    }

    menu.appendChild(tabsBar);
    menu.appendChild(phrasesList);

    toggleBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        toggleMenu();
        toggleBtn.blur();
    });

    document.addEventListener("click", (ev) => {
        if (!container.contains(ev.target)) {
            toggleMenu(false);
        }
    });

    container.appendChild(menu);
    container.appendChild(toggleBtn);

    function mountChat() {
        if (!document.getElementById("chatSystem") && document.body) {
            document.body.appendChild(container);
        }
    }

    if (document.body) {
        mountChat();
    } else {
        document.addEventListener("DOMContentLoaded", mountChat);
    }

    function handleKeyDown(e) {
        const tag = e.target && e.target.tagName;
        const isTyping = tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable;
        if (isTyping || e.repeat) return;

        if (e.code === "KeyC" || (typeof e.key === "string" && e.key.toLowerCase() === "c")) {
            e.preventDefault();
            e.stopPropagation();
            if (document.activeElement && typeof document.activeElement.blur === "function") {
                document.activeElement.blur();
            }
            toggleMenu();
        } else if (e.code === "Escape" || e.key === "Escape") {
            toggleMenu(false);
        }
    }

    window.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("keydown", handleKeyDown, true);

    return { toggleMenu, sendPhrase: sendMessage, sendMessage };
}