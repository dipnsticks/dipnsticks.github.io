/* =========================================
   DIP N' STICKS — BASIC SMART CHATBOT
   Vanilla JavaScript
========================================= */

(() => {
    "use strict";

    // Prevent duplicate chatbot initialization
    if (document.getElementById("dns-chat-root")) return;

    // =====================================
    // BUSINESS INFORMATION
    // Customize these details anytime
    // =====================================

    const BUSINESS = {
        name: "DIP N’ STICKS",
        location: "Near Bonanza, City Center Qamber, Swat, KPK, Pakistan",
        phone: "+92 323 5952364",
        phoneLink: "+923235952364",
        hours: [
            { days: "Saturday–Sunday", time: "11 AM–10 PM" },
            { days: "Monday–Thursday", time: "1 PM–10 PM" },
            { days: "Friday", time: "3 PM–9 PM" }
        ],
        faqs: [
            { question: "Is everything cooked fresh?", answer: "Yes, everything is cooked fresh." },
            { question: "What currency are the prices in?", answer: "All menu prices are in PKR." },
            { question: "Can I ask about allergies or dietary needs?", answer: "Please tell our team about any allergies or dietary needs before ordering." },
            { question: "Are there any current discounts?", answer: "I don’t have any current discounts to share. Contact the shop for the latest information." }
        ],
        menu: [
            { category: "Corn Dogs", items: [["Full Cheese", 449], ["Full Sausage", 349], ["Half Cheese & Sausage", 399]] },
            { category: "Croquettes", items: [["5 pieces", 299], ["8 pieces", 399]] },
            { category: "Blazin Bars", items: [["5 pieces", 449], ["8 pieces", 649]] },
            { category: "French Fries", items: [["Regular", 249], ["Large", 319]] },
            { category: "Nuggets", items: [["5 pieces", 299], ["8 pieces", 379]] },
            { category: "Tender Pops", items: [["10 pieces", 499], ["20 pieces", 899]] },
            { category: "Extra Dip", items: [["Per dip", 39]] }
        ],
        menuPage: "menu.html",
        locationPage: "location.html",
        reviewsPage: "reviews.html",
        policiesPage: "policies.html",
        upcomingPage: "upcoming.html"
    };


    // =====================================
    // CHATBOT HTML
    // =====================================

    const root = document.createElement("div");

    root.id = "dns-chat-root";

    root.innerHTML = `
        <button
            type="button"
            class="dns-chat-launcher"
            aria-label="Open DipnSticks Assistant"
            aria-expanded="false"
            aria-controls="dns-chat-window"
        >
            <svg class="dns-chat-launcher-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.5L3 21l2-5.5A8.5 8.5 0 1 1 21 11.5Z" />
            </svg>
        </button>

        <section
            class="dns-chat-window"
            id="dns-chat-window"
            role="dialog"
            aria-label="DipnSticks Assistant"
            aria-modal="false"
            aria-hidden="true"
        >

            <header class="dns-chat-header">

                <div class="dns-chat-avatar">
                    <img src="assets/images/logo.webp" alt="DIP N’ STICKS logo">
                </div>

                <div class="dns-chat-header-info">
                    <strong>DipnSticks Assistant</strong>
                    <span class="dns-chat-status">
                        Menu, prices, hours & directions
                    </span>
                </div>

                <button
                    type="button"
                    class="dns-chat-header-btn dns-chat-minimize"
                    aria-label="Minimize chat"
                >
                    −
                </button>

                <button
                    type="button"
                    class="dns-chat-header-btn dns-chat-close"
                    aria-label="Close chat"
                >
                    ×
                </button>

            </header>

            <div
                class="dns-chat-messages"
                aria-live="polite"
                aria-relevant="additions"
            >
                <div class="dns-chat-welcome">
                    <p class="dns-chat-welcome-kicker">Welcome to DIP N’ STICKS</p>
                    <h2>Cravings? We’ve got you.</h2>
                    <p>Pick a shortcut below for menu prices, opening hours, directions, or contact details.</p>
                    <div class="dns-chat-welcome-facts">
                        <span>Cooked fresh</span>
                        <span>Prices in PKR</span>
                        <span>In Swat</span>
                    </div>
                </div>
            </div>

            <div class="dns-chat-suggestions" role="group" aria-label="Suggested questions">
                <button type="button" class="dns-chat-suggestion" data-message="Show me the menu and prices">
                    Menu &amp; prices
                </button>
                <button type="button" class="dns-chat-suggestion" data-message="What are your opening hours?">
                    Opening hours
                </button>
                <button type="button" class="dns-chat-suggestion" data-message="Where can I find you?">
                    Find us
                </button>
                <button type="button" class="dns-chat-suggestion" data-message="How can I contact you?">
                    Contact us
                </button>
                <button type="button" class="dns-chat-suggestion" data-message="Show me the FAQs">
                    FAQs
                </button>
            </div>

        </section>
    `;

    document.body.appendChild(root);


    // =====================================
    // SELECT ELEMENTS
    // =====================================

    const launcher = root.querySelector(".dns-chat-launcher");

    const windowElement = root.querySelector(".dns-chat-window");

    const messages = root.querySelector(".dns-chat-messages");

    const welcomeCard = root.querySelector(".dns-chat-welcome");

    const closeButton = root.querySelector(".dns-chat-close");

    const minimizeButton = root.querySelector(".dns-chat-minimize");

    const suggestions = root.querySelectorAll(".dns-chat-suggestion");

    // =====================================
    // OPEN / CLOSE CHAT
    // =====================================

    function openChat() {

        windowElement.classList.add("dns-chat-open");

        windowElement.setAttribute("aria-hidden", "false");

        launcher.setAttribute("aria-expanded", "true");

        launcher.setAttribute("aria-label", "Close DipnSticks Assistant");

        suggestions[0].focus();

    }

    function closeChat() {

        windowElement.classList.remove("dns-chat-open");

        windowElement.setAttribute("aria-hidden", "true");

        launcher.setAttribute("aria-expanded", "false");

        launcher.setAttribute("aria-label", "Open DipnSticks Assistant");

        launcher.focus();

    }

    launcher.addEventListener("click", () => {

        const isOpen = windowElement.classList.contains("dns-chat-open");

        if (isOpen) {
            closeChat();
        } else {
            openChat();
        }

    });

    closeButton.addEventListener("click", closeChat);

    minimizeButton.addEventListener("click", closeChat);


    // =====================================
    // ADD CHAT MESSAGE
    // =====================================

    function addMessage(text, sender = "bot", response = {}) {

        const message = document.createElement("div");

        message.className =
            `dns-chat-message dns-chat-${sender}`;

        const copy = document.createElement("p");
        copy.className = "dns-chat-message-text";
        copy.textContent = text;
        message.appendChild(copy);

        if (response.menuItems && sender === "bot") {
            message.classList.add("dns-chat-menu-message");

            const menu = document.createElement("div");
            menu.className = "dns-chat-menu-list";

            response.menuItems.forEach(category => {
                const section = document.createElement("section");
                section.className = "dns-chat-menu-category";

                const title = document.createElement("h3");
                title.textContent = category.category;
                section.appendChild(title);

                category.items.forEach(([name, price]) => {
                    const row = document.createElement("div");
                    row.className = "dns-chat-menu-price";

                    const itemName = document.createElement("span");
                    itemName.textContent = name;

                    const itemPrice = document.createElement("strong");
                    itemPrice.textContent = "PKR " + price;

                    row.append(itemName, itemPrice);
                    section.appendChild(row);
                });

                menu.appendChild(section);
            });

            message.appendChild(menu);
        }

        if (response.faqs && sender === "bot") {
            message.classList.add("dns-chat-faq-message");

            const faqList = document.createElement("div");
            faqList.className = "dns-chat-faq-list";

            response.faqs.forEach(({ question, answer }) => {
                const item = document.createElement("section");
                item.className = "dns-chat-faq-item";

                const heading = document.createElement("h3");
                heading.textContent = question;

                const detail = document.createElement("p");
                detail.textContent = answer;

                item.append(heading, detail);
                faqList.appendChild(item);
            });

            message.appendChild(faqList);
        }

        if ((response.hours || response.detail) && sender === "bot") {
            message.classList.add("dns-chat-detail-message");

            const card = document.createElement("div");
            card.className = "dns-chat-detail-card";

            const label = document.createElement("p");
            label.className = "dns-chat-detail-label";
            label.textContent = response.detailLabel || "Weekly hours";
            card.appendChild(label);

            if (response.hours) {
                const hoursList = document.createElement("dl");
                hoursList.className = "dns-chat-hours-list";

                response.hours.forEach(({ days, time }) => {
                    const row = document.createElement("div");
                    row.className = "dns-chat-hours-row";

                    const dayLabel = document.createElement("dt");
                    dayLabel.textContent = days;

                    const timeLabel = document.createElement("dd");
                    timeLabel.textContent = time;

                    row.append(dayLabel, timeLabel);
                    hoursList.appendChild(row);
                });

                card.appendChild(hoursList);
            } else {
                const detail = document.createElement("p");
                detail.className = "dns-chat-detail-value";
                detail.textContent = response.detail;
                card.appendChild(detail);
            }

            message.appendChild(card);

            if (response.note) {
                const note = document.createElement("p");
                note.className = "dns-chat-detail-note";
                note.textContent = response.note;
                message.appendChild(note);
            }
        }

        if (response.link && sender === "bot") {
            const anchor = document.createElement("a");
            anchor.className = "dns-chat-message-link";
            anchor.href = response.link;
            anchor.textContent = response.linkText || "View details";
            message.appendChild(anchor);
        }

        messages.appendChild(message);

        messages.scrollTop = messages.scrollHeight;

    }


    // =====================================
    // BOT RESPONSE SYSTEM
    // =====================================

    function getResponse(message) {

        const text = message.toLowerCase().trim();

        // Greetings
        if (/^(hi|hello|hey|salam|assalamualaikum|aoa)\b/.test(text)) {

            return {
                text: "Hello! Welcome to DIP N’ STICKS. I can help with menu items and prices, opening hours, directions, phone contact, reviews, and our policies. What would you like to know?"
            };

        }

        // Frequently asked questions
        if (/\b(faqs?|frequently asked questions|common questions)\b/.test(text)) {

            return {
                text: "Frequently asked questions",
                faqs: BUSINESS.faqs
            };

        }

        // Opening hours
        if (/\b(hours|opening|timing|timings|open|close|closing|today)\b/.test(text)) {

            return {
                text: "Our weekly hours are:",
                hours: BUSINESS.hours,
                note: "Hours are local to Swat. Call us if you need to confirm before visiting.",
                link: BUSINESS.locationPage,
                linkText: "View location & hours"
            };

        }

        // Contact details
        if (/\b(contact|phone|number|call|whatsapp|telephone)\b/.test(text)) {

            return {
                text: "Call DIP N’ STICKS:",
                detailLabel: "Phone",
                detail: BUSINESS.phone,
                link: "tel:" + BUSINESS.phoneLink,
                linkText: "Call the shop"
            };

        }

        // Directions and address
        if (/\b(location|address|where|direction|directions|map|find us|nearby)\b/.test(text)) {

            return {
                text: "You’ll find us at:",
                detailLabel: "Our address",
                detail: BUSINESS.location,
                note: "The location page has a map and directions.",
                link: BUSINESS.locationPage,
                linkText: "View directions"
            };

        }

        // Menu prices
        if (
            /\b(price|prices|cost|rate|rates|how much|menu|food|items|products|available|offerings)\b/.test(text) &&
            !/\b(corn ?dogs?|corndogs?|fries|nuggets?|croquettes?|blazin ?bars?|bars?|tender pops?|dips?|sauces?)\b/.test(text)
        ) {

            return {
                text: "Here’s our menu. All prices are in PKR.",
                menuItems: BUSINESS.menu,
                link: BUSINESS.menuPage,
                linkText: "Browse the full menu"
            };

        }

        // Product-specific details
        if (/\b(corn ?dogs?|corndogs?)\b/.test(text)) {

            return {
                text: "Corn Dogs come in Full Cheese (PKR 449), Full Sausage (PKR 349), and Half Cheese & Sausage (PKR 399).",
                link: BUSINESS.menuPage,
                linkText: "Browse the full menu"
            };

        }

        if (/\b(fries|french fries)\b/.test(text)) {

            return {
                text: "French Fries are PKR 249 for Regular and PKR 319 for Large.",
                link: BUSINESS.menuPage,
                linkText: "Browse the full menu"
            };

        }

        if (/\b(nuggets?)\b/.test(text)) {

            return {
                text: "Nuggets come in 5-piece (PKR 299) and 8-piece (PKR 379) options.",
                link: BUSINESS.menuPage,
                linkText: "Browse the full menu"
            };

        }

        if (/\b(croquettes?)\b/.test(text)) {

            return {
                text: "Croquettes come in 5-piece (PKR 299) and 8-piece (PKR 399) options.",
                link: BUSINESS.menuPage,
                linkText: "Browse the full menu"
            };

        }

        if (/\b(blazin ?bars?|bars?)\b/.test(text)) {

            return {
                text: "Blazin Bars come in 5-piece (PKR 449) and 8-piece (PKR 649) options.",
                link: BUSINESS.menuPage,
                linkText: "Browse the full menu"
            };

        }

        if (/\b(tender pops?)\b/.test(text)) {

            return {
                text: "Tender Pops come in 10-piece (PKR 499) and 20-piece (PKR 899) options.",
                link: BUSINESS.menuPage,
                linkText: "Browse the full menu"
            };

        }

        if (/\b(dip|dips|sauce|sauces)\b/.test(text)) {

            return {
                text: "You can add an extra dip for PKR 39.",
                link: BUSINESS.menuPage,
                linkText: "Browse the full menu"
            };

        }

        // Reviews and other site information
        if (/\b(review|reviews|feedback|rating)\b/.test(text)) {

            return {
                text: "We appreciate your feedback! Read customer reviews or leave one on our reviews page.",
                link: BUSINESS.reviewsPage,
                linkText: "Read customer reviews"
            };

        }

        if (/\b(policy|policies|refund|refunds|allergy|allergies|dietary|complaint|problem)\b/.test(text)) {

            return {
                text: "Please tell our team about allergies or dietary needs before ordering. If there’s an issue, let us know before leaving the counter so we can review it. See all order and quality policies here.",
                link: BUSINESS.policiesPage,
                linkText: "Read our policies"
            };

        }

        if (/\b(upcoming|new items|coming soon|new products)\b/.test(text)) {

            return {
                text: "There are no new products announced right now. Check the Upcoming page for updates.",
                link: BUSINESS.upcomingPage,
                linkText: "See what’s upcoming"
            };

        }

        if (/\b(discount|discounts|offer|offers|deal|deals|promotion)\b/.test(text)) {

            return {
                text: "I don’t have any current discounts to share. Check the menu page or contact the shop for the latest information.",
                link: BUSINESS.menuPage,
                linkText: "View the menu"
            };

        }

        if (/\b(about|who are you|what is dip)\b/.test(text)) {

            return {
                text: "DIP N’ STICKS serves freshly cooked corn dogs, croquettes, Blazin Bars, fries, nuggets, and Tender Pops. Dip it. Stick it. Love it!",
                link: "about.html",
                linkText: "About DIP N’ STICKS"
            };

        }

        // Thanks and goodbye
        if (/\b(thanks|thank you|thx)\b/.test(text)) {

            return {
                text: "You’re welcome! Hope to see you at DIP N’ STICKS."
            };

        }

        if (/\b(bye|goodbye|see you)\b/.test(text)) {

            return {
                text: "Thanks for visiting DIP N’ STICKS. Have a delicious day!"
            };

        }

        // Default
        return {
            text: "I don’t have that detail yet, but I can help with menu items and prices, opening hours, directions, phone contact, reviews, and our policies. You can also call us at " + BUSINESS.phone + "."
        };

    }


    // =====================================
    // SEND MESSAGE
    // =====================================

    function addLoadingMessage() {

        const loading = document.createElement("div");
        loading.className = "dns-chat-message dns-chat-bot dns-chat-loading";
        loading.setAttribute("role", "status");

        const label = document.createElement("span");
        label.textContent = "Preparing your answer…";

        const track = document.createElement("span");
        track.className = "dns-chat-loading-track";
        track.setAttribute("aria-hidden", "true");

        const bar = document.createElement("span");
        bar.className = "dns-chat-loading-bar";
        track.appendChild(bar);
        loading.append(label, track);
        messages.appendChild(loading);
        messages.scrollTop = messages.scrollHeight;

        return loading;
    }

    function sendMessage(message, responseDelay = 350) {

        const cleanMessage = message.trim();

        if (!cleanMessage) return;

        if (cleanMessage.length > 300) return;

        welcomeCard.remove();

        addMessage(cleanMessage, "user");

        const response = getResponse(cleanMessage);
        const loading = responseDelay > 350 ? addLoadingMessage() : null;

        if (loading) {
            suggestions.forEach(button => {
                button.disabled = true;
            });
        }

        window.setTimeout(() => {

            loading?.remove();
            addMessage(response.text, "bot", response);

            if (loading) {
                suggestions.forEach(button => {
                    button.disabled = false;
                });
            }

        }, responseDelay);

    }


    suggestions.forEach(button => {
        button.addEventListener("click", () => {
            sendMessage(button.dataset.message, 2000);
        });
    });


    // =====================================
    // ESCAPE KEY
    // =====================================

    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            windowElement.classList.contains("dns-chat-open")
        ) {

            closeChat();

        }

    });


})();