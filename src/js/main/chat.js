function createQuickChat(localPlayer, multiplayer) {
    const phrases = {
        greetings: [
            "Hi", "Hello", "Hey", "Yo!", "Welcome", "Welcome back", 
            "Bye", "See ya", "Later!", "Good luck", "Have fun", 
            "GG", "Well played", "Good game", "Nice try"
        ],
        questions: [
            "How?", "Why?", "What?!", "Where?", "When?", "Who?", 
            "Ready?", "Need help?", "What's next?", "Are you sure?", 
            "Can you help?", "Any ideas?", "Got a plan?", "Where to?", "What happened?"
        ],
        answers: [
            "Yes", "No", "Ok", "Maybe", "I don't know", "No problem", 
            "You're welcome", "Thanks!", "Thank you", "Sorry", "Not yet", 
            "Almost", "Done!", "Got it", "Understood", "Never mind", "Forget it"
        ],
        certainty: [
            "Definitely", "For sure", "100%", "Of course", "No way", 
            "Doubt it", "Trust me", "Exactly", "True", "False", 
            "I think so", "I don't think so", "Probably", "Impossible", "Without a doubt"
        ],
        commands: [
            "Follow me", "Wait", "Look", "Help", "Come here", "Stop!", 
            "Let's go!", "One sec", "Hold on", "Go ahead", "Stay here", 
            "Run!", "Hide!", "Jump!", "Hurry up!", "Slow down", "Back up", "Spread out"
        ],
        strategy: [
            "Attack!", "Defend!", "Retreat!", "Push!", "Fall back!", 
            "Cover me", "Flank them", "Stick together", "Split up", 
            "Hold the line", "Focus!", "Wait for me", "I'll lead", "Group up"
        ],
        directions: [
            "Left", "Right", "Up", "Down", "Front", "Behind", 
            "Inside", "Outside", "Over here", "Over there", "North", "South", "East", "West"
        ],
        alerts: [
            "Watch out!", "Behind you", "Careful!", "Incoming!", "Danger!", 
            "Trap!", "Ambush!", "All clear", "Enemy spotted", "They're coming", "Look up!"
        ],
        status: [
            "On my way", "I'm ready", "Not ready", "I'm hit", "Low health", 
            "Need healing", "Out of ammo", "I'm stuck", "Lagging!", "AFK / BRB", "I'm back"
        ],
        reactions: [
            "Wow", "???", "Nice", "Awesome!", "Cool", "Oops", "My bad", 
            "Haha", "LOL", "Noooo!", "Finally!", "What a save!", "Unbelievable!", "Yikes", "Let's gooo!"
        ],
        praise: [
            "Great job!", "Amazing!", "You're awesome", "Good work", 
            "Nice shot!", "Clutch!", "Legend!", "We did it!", "Teamwork!"
        ],
    };

    const container = document.createElement("div");
    container.id = "chatSystem";
    container.style.position = "fixed";
    container.style.bottom = "12px";
    container.style.left = "12px";
    container.style.zIndex = "2147483647";

    const menu = document.createElement("div");
    menu.id = "quickChatMenu";
    menu.style.display = "none";
    menu.style.flexDirection = "column";
    menu.style.background = "#ffffff";
    menu.style.maxHeight = "140px";
    menu.style.overflowY = "auto";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.textContent = "Chat (C)";
    toggleBtn.style.background = "#ffffff";
    toggleBtn.style.color = "#000000";
    toggleBtn.style.border = "none";
    toggleBtn.style.cursor = "pointer";

    function toggleMenu(forceState) {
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

    phrases.forEach((phrase) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = phrase;
        btn.style.background = "#ffffff";
        btn.style.color = "#000000";
        btn.style.border = "none";
        btn.style.textAlign = "left";
        btn.style.cursor = "pointer";
        btn.addEventListener("click", (ev) => {
            ev.stopPropagation();
            sendMessage(phrase);
        });

        menu.appendChild(btn);
    });

    toggleBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        toggleMenu();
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

    window.addEventListener(
        "keydown",
        (e) => {
            const tag = e.target && e.target.tagName;
            const isTyping = tag === "INPUT" || tag === "TEXTAREA" || e.target?.isContentEditable;
            if (isTyping || e.repeat) return;

            if (e.code === "KeyC" || (e.key && e.key.toLowerCase() === "c")) {
                mountChat();
                toggleMenu();
            } else if (e.code === "Escape" || e.key === "Escape") {
                toggleMenu(false);
            }
        },
        true
    );
    return { toggleMenu, sendPhrase: sendMessage, sendMessage };
}