const newsData = [
    {
        date: "December 16, 2026",
        version: "BETA 1.4",
        title: "What’s new and what’s coming next",
        sections: [
            {
                heading: "Added in this update",
                items: [
                    "More chat phrases",
                    "Bug fixes",
                    "New menu system",
                    "New server system (the old one experiences slowness and glitches)",
                ]
            },
            {
                heading: "In development & coming next",
                items: [
                    "New map preview system",
                    "HP system",
                    "Servers (more than one server per map)",
                    "Emotes",
                    "More maps",
                    "Faces (these are not PNG files they will be created using JavaScript)"
                ]
            },
            {
                heading: "For <b>BETA 1.5</b> / <b>BETA 1.6</b>",
                items: [
                    "Servers for all maps will support a maximum of 18 players. Each map will have 20 separate servers, each with a capacity of up to 18 players. These servers will be isolated from one another, which will help reduce lag; if a server becomes full, a new one will be created automatically, and if a server is empty, it will be deleted",
                    "<b>HP SYSTEM</b>, each player will have a health bar",
                    "<b>EMOTES</b>, which will allow players to express themselves through various actions and gestures",
                    "<b>T-SHIRTS</b>: these will be PNG files, but it will take a little while for them to be added",
                    "<b>HATS AND GLASSES</b>: the models will be in OBJ/MTL format; that’s all for now, as more will be added in the future",
                    "<b>FACES</b>: these will not be PNG files, but rather pure code leveraging <b>THREE.js</b> meaning each face will have its own dedicated JavaScript code"
                ]
            }
        ],
        author: "Hecctor"
    },
    {
        date: "December 9, 2026",
        version: "BETA 1.3",
        title: "What’s new and what’s coming next",
        sections: [
            {
                heading: "Added in this update",
                items: [
                    "Chat",
                    "Bug fixes",
                    "Improved multiplayer system",
                    "Improved data system"
                ]
            },
            {
                heading: "In development & coming next",
                items: [
                    "New menu system",
                    "New map preview system"
                ]
            }
        ],
        author: "Hecctor"
    },
    {
        date: "December 1, 2026",
        version: "BETA 1.2.1",
        title: "What’s new and what’s coming next",
        sections: [
            {
                heading: "Added in this update",
                items: [
                    {
                        text: "New pages: <b>(In info)</b>",
                        subitems: [
                            "Overview",
                            "Rules",
                            "Technical",
                            "What Are We"
                        ]
                    }
                ]
            },
            {
                heading: "In development & coming next",
                items: [
                    "Chat",
                    "New maps"
                ],
                footerNote: "The update for <strong>T-shirts</strong> might be the next one after the chat update, though nothing is confirmed yet."
            }
        ],
        author: "Hecctor"
    },
    {
        date: "November 29, 2026",
        version: "BETA 1.2",
        title: "What’s new and what’s coming next",
        sections: [
            {
                heading: "Added in this update",
                items: [
                    "New map: <strong>The Best Park</strong>",
                    "Camera improvements",
                    "Better multiplayer system",
                    "New UI",
                    "Better Customization system"
                ]
            },
            {
                heading: "In development & coming next",
                intro: "We are working on the <strong>chat</strong> feature, which will include predefined phrases <strong>(plus emojis, following the update)</strong>.",
                items: [
                    {
                        text: "Character customization:",
                        subitems: [
                            "T-shirts",
                            "Faces"
                        ],
                        sublistClass: "news-sublist"
                    },
                    "Chat emojis",
                    "New maps",
                    "Emotes to enhance the player experience"
                ],
                footerNote: "The update for <strong>T-shirts</strong> might be the next one after the chat update, though nothing is confirmed yet."
            }
        ],
        author: "Hecctor"
    },
    {
        date: "November 25, 2026",
        version: "BETA 1.1",
        title: "New Maps",
        sections: [
            {
                heading: "Added in this update",
                items: [
                    "Mountain",
                    "Obby Tower"
                ],
                footerNote: "In the next update, we will add more maps and some improvements."
            }
        ],
        author: "Hecctor"
    },
    {
        date: "November 23, 2026",
        version: "BETA 1",
        title: "Welcome to TocRooms!",
        sections: [
            {
                intro: "We are currently live in version <strong>BETA 1</strong>! While the platform is up and running, we are still actively developing several core features to enhance your experience, including:",
                items: [
                    "Character customization",
                    "Chat",
                    "New maps"
                ],
                footerNote: "Since creating these features will take time, we want <strong>you</strong>, our community, to get involved! Feel free to share your creative ideas, suggestions, and map concepts."
            }
        ],
        author: "Hecctor"
    }
];

function renderNews() {
    const feed = document.getElementById("newsFeed") || document.querySelector(".news-feed");
    if (!feed) return;

    feed.innerHTML = "";

    newsData.forEach((post) => {
        const article = document.createElement("article");
        article.className = "news-card";

        const topDiv = document.createElement("div");
        topDiv.className = "news-card-top";
        topDiv.innerHTML = `<span class="news-date">${post.date}ㅤㅤㅤ<b>${post.version}</b></span>`;
        article.appendChild(topDiv);

        const h2 = document.createElement("h2");
        h2.innerHTML = post.title;
        article.appendChild(h2);

        post.sections.forEach((sec) => {
            const secDiv = document.createElement("div");
            secDiv.className = "news-section";

            if (sec.heading) {
                const h3 = document.createElement("h3");
                h3.innerHTML = sec.heading;
                secDiv.appendChild(h3);
            }

            if (sec.intro) {
                const pIntro = document.createElement("p");
                pIntro.innerHTML = sec.intro;
                secDiv.appendChild(pIntro);
            }

            if (sec.items && sec.items.length > 0) {
                const ul = document.createElement("ul");
                ul.className = "news-list";

                sec.items.forEach((item) => {
                    const li = document.createElement("li");

                    if (typeof item === "string") {
                        li.innerHTML = item;
                        ul.appendChild(li);
                    } else {
                        li.innerHTML = item.text;
                        ul.appendChild(li);

                        if (item.subitems && item.subitems.length > 0) {
                            const subUl = document.createElement("ul");
                            if (item.sublistClass) {
                                subUl.className = item.sublistClass;
                            }
                            item.subitems.forEach((sub) => {
                                const subLi = document.createElement("li");
                                subLi.innerHTML = sub;
                                subUl.appendChild(subLi);
                            });
                            if (item.sublistClass) {
                                li.appendChild(subUl);
                            } else {
                                ul.appendChild(subUl);
                            }
                        }
                    }
                });

                secDiv.appendChild(ul);
            }

            if (sec.footerNote) {
                const pNote = document.createElement("p");
                pNote.innerHTML = sec.footerNote;
                secDiv.appendChild(pNote);
            }

            article.appendChild(secDiv);
        });

        const authorDiv = document.createElement("div");
        authorDiv.className = "news-author";
        authorDiv.innerHTML = `Best regards, <strong>${post.author}</strong>`;
        article.appendChild(authorDiv);

        feed.appendChild(article);
    });
}

document.addEventListener("DOMContentLoaded", renderNews);