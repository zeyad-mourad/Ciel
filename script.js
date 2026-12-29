document.addEventListener("DOMContentLoaded", () => {
    const preloader = document.getElementById("archive-preloader");
    const preloaderPercent = document.getElementById("preloader-percent");
    const preloaderFill = document.getElementById("preloader-fill");
    const scrollProgress = document.getElementById("scroll-progress");
    const hero = document.querySelector(".hero");
    const heroTitle = document.querySelector(".hero h1");
    const searchInput = document.getElementById("track-search");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const trackCards = document.querySelectorAll(".track-card");
    const tracksCount = document.getElementById("tracks-count");

    let activeArtist = "ALL";

    /* 1) Cinematic Boot Preloader (00% -> 100%) */
    let progress = 0;
    const bootInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 14) + 6;
        if (progress >= 100) {
            progress = 100;
            clearInterval(bootInterval);
            if (preloaderPercent) preloaderPercent.textContent = "100%";
            if (preloaderFill) preloaderFill.style.width = "100%";

            setTimeout(() => {
                document.body.classList.add("is-ready");
                if (preloader) {
                    preloader.classList.add("is-done");
                    setTimeout(() => preloader.remove(), 950);
                }
            }, 220);
            return;
        }

        const formatted = String(progress).padStart(2, "0");
        if (preloaderPercent) preloaderPercent.textContent = `${formatted}%`;
        if (preloaderFill) preloaderFill.style.width = `${progress}%`;
    }, 55);

    /* 2) Custom Magnetic Cursor (Desktop) */
    const cursorDot = document.getElementById("cursor-dot");
    const cursorRing = document.getElementById("cursor-ring");

    if (window.matchMedia("(pointer: fine)").matches && cursorDot && cursorRing) {
        document.body.classList.add("has-custom-cursor");

        let mouseX = window.innerWidth / 2;
        let mouseY = window.innerHeight / 2;
        let ringX = mouseX;
        let ringY = mouseY;

        window.addEventListener("mousemove", (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        });

        const animateCursor = () => {
            ringX += (mouseX - ringX) * 0.14;
            ringY += (mouseY - ringY) * 0.14;
            cursorRing.style.left = `${ringX}px`;
            cursorRing.style.top = `${ringY}px`;
            requestAnimationFrame(animateCursor);
        };
        requestAnimationFrame(animateCursor);

        document.querySelectorAll("a, button, input, textarea, .artist-card, .track-card, .album-card").forEach((el) => {
            el.addEventListener("mouseenter", () => cursorRing.classList.add("is-hover"));
            el.addEventListener("mouseleave", () => cursorRing.classList.remove("is-hover"));
        });
    }

    /* 3) 3D Tilt + Spotlight Glow on Cards */
    const tiltCards = document.querySelectorAll(".artist-card, .track-card, .album-card, .spotify-card, .note-card, .quest-card, .matrix-card, .gear-item, .timeline-step, .quote-panel, .takes-panel");
    tiltCards.forEach((card) => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const rx = ((y / rect.height) - 0.5) * -7;
            const ry = ((x / rect.width) - 0.5) * 7;

            card.style.setProperty("--mx", `${x}px`);
            card.style.setProperty("--my", `${y}px`);
            card.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "";
        });
    });

    /* 4) Magnetic Buttons */
    document.querySelectorAll(".explore, .filter-btn").forEach((btn) => {
        btn.addEventListener("mousemove", (e) => {
            const rect = btn.getBoundingClientRect();
            const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
            const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
            btn.style.transform = `translate(${x}px, ${y}px)`;
        });

        btn.addEventListener("mouseleave", () => {
            btn.style.transform = "";
        });
    });

    /* 5) Scroll Progress Bar + Hero Parallax */
    window.addEventListener("scroll", () => {
        const scrollTop = window.scrollY;
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
        const percent = maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0;

        if (scrollProgress) {
            scrollProgress.style.width = `${percent}%`;
        }

        if (hero && heroTitle && scrollTop < hero.offsetHeight + 120) {
            heroTitle.style.transform = `translateY(${scrollTop * 0.16}px)`;
        }
    });

    /* 6) Staggered Scroll Reveal */
    const revealTargets = document.querySelectorAll(
        "section:not(.hero) .section-heading, .artist-card, .spotify-card, .track-card, .album-card, .about-bio, .stat-box, .note-card, .quest-card, .suggest-form, .rotation-banner, .matrix-card, .gear-item, .timeline-step, .quote-panel, .takes-panel"
    );

    revealTargets.forEach((el, index) => {
        el.classList.add("reveal-item");
        el.style.setProperty("--reveal-delay", `${(index % 4) * 65}ms`);
    });

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.1, rootMargin: "0px 0px -25px 0px" }
        );

        revealTargets.forEach((el) => observer.observe(el));
    } else {
        revealTargets.forEach((el) => el.classList.add("is-visible"));
    }

    /* 7) Tracks Search & Filter */
    function updateTracks() {
        const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
        let visibleCount = 0;

        trackCards.forEach((card) => {
            const artist = (card.dataset.artist || "").trim();
            const title = (card.querySelector("h3")?.textContent || "").toLowerCase();
            const artistLower = artist.toLowerCase();

            const matchesArtist = activeArtist === "ALL" || artist === activeArtist;
            const matchesSearch = !query || title.includes(query) || artistLower.includes(query);

            if (matchesArtist && matchesSearch) {
                card.style.display = "flex";
                visibleCount += 1;
            } else {
                card.style.display = "none";
            }
        });

        if (tracksCount) {
            const formatted = String(visibleCount).padStart(2, "0");
            tracksCount.textContent = `${formatted} TRACKS`;
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", updateTracks);
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            activeArtist = btn.dataset.artist || "ALL";
            updateTracks();
        });
    });

    /* 8) Clean Fallback for Broken Images */
    document.querySelectorAll(".artist-card img, .track-banner img").forEach((img) => {
        img.addEventListener("error", () => {
            img.style.display = "none";
        });
    });

    /* 9) Interactive Hero Audio Wave Canvas */
    const waveCanvas = document.getElementById("hero-wave-canvas");
    if (waveCanvas && hero && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const ctx = waveCanvas.getContext("2d");
        let w = 0;
        let h = 0;
        let time = 0;
        const mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5, active: false };

        const resizeCanvas = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            w = hero.clientWidth;
            h = hero.clientHeight;
            waveCanvas.width = Math.floor(w * dpr);
            waveCanvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };

        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);

        hero.addEventListener("mousemove", (e) => {
            const rect = hero.getBoundingClientRect();
            mouse.targetX = (e.clientX - rect.left) / rect.width;
            mouse.targetY = (e.clientY - rect.top) / rect.height;
            mouse.active = true;
        });

        hero.addEventListener("mouseleave", () => {
            mouse.active = false;
            mouse.targetX = 0.5;
            mouse.targetY = 0.5;
        });

        const waveLines = [
            { amp: 26, freq: 0.008, speed: 0.014, offset: 0.0, alpha: 0.32, width: 1.2 },
            { amp: 38, freq: 0.006, speed: 0.010, offset: 1.7, alpha: 0.22, width: 1.0 },
            { amp: 18, freq: 0.011, speed: 0.018, offset: 3.1, alpha: 0.16, width: 0.9 },
            { amp: 48, freq: 0.0045, speed: 0.008, offset: 4.6, alpha: 0.12, width: 1.0 },
            { amp: 30, freq: 0.0095, speed: 0.012, offset: 5.8, alpha: 0.18, width: 0.8 },
        ];

        const drawWaves = () => {
            ctx.clearRect(0, 0, w, h);

            mouse.x += (mouse.targetX - mouse.x) * 0.06;
            mouse.y += (mouse.targetY - mouse.y) * 0.06;

            const baseCenterY = h * 0.58 + (mouse.y - 0.5) * 45;
            const mousePxX = mouse.x * w;

            const glow = ctx.createRadialGradient(mousePxX, baseCenterY, 10, mousePxX, baseCenterY, Math.max(w, h) * 0.38);
            glow.addColorStop(0, "rgba(255, 255, 255, 0.07)");
            glow.addColorStop(1, "rgba(255, 255, 255, 0)");
            ctx.fillStyle = glow;
            ctx.fillRect(0, 0, w, h);

            waveLines.forEach((line, idx) => {
                ctx.beginPath();
                ctx.strokeStyle = `rgba(225, 225, 225, ${line.alpha})`;
                ctx.lineWidth = line.width;

                for (let x = 0; x <= w; x += 6) {
                    const distFromMouse = Math.abs(x - mousePxX);
                    const influence = Math.max(0, 1 - distFromMouse / (w * 0.28));
                    const boost = mouse.active ? influence * 38 : influence * 10;

                    const y =
                        baseCenterY +
                        (idx - 2) * 18 +
                        Math.sin(x * line.freq + time * (line.speed * 60) + line.offset) * (line.amp + boost) +
                        Math.cos(x * line.freq * 1.9 - time * (line.speed * 35)) * (line.amp * 0.35);

                    if (x === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                }

                ctx.stroke();
            });

            time += 0.016;
            requestAnimationFrame(drawWaves);
        };

        drawWaves();
    }

    /* 10) Listening Room Mood Switcher */
    const moodButtons = document.querySelectorAll(".mood-btn");
    const moodStatus = document.getElementById("mood-status");
    const spotifyLabel = document.getElementById("spotify-label");
    const spotifyTitle = document.getElementById("spotify-title");
    const spotifyIframe = document.getElementById("spotify-iframe");

    moodButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const newSrc = btn.dataset.src;
            if (!spotifyIframe || !newSrc || spotifyIframe.src === newSrc) return;

            moodButtons.forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");

            if (moodStatus) moodStatus.textContent = `MOOD: ${btn.dataset.mood || ""}`;
            if (spotifyLabel) spotifyLabel.textContent = btn.dataset.label || "";
            if (spotifyTitle) spotifyTitle.textContent = btn.dataset.title || "";

            spotifyIframe.classList.add("is-switching");
            setTimeout(() => {
                spotifyIframe.src = newSrc;
                spotifyIframe.classList.remove("is-switching");
            }, 180);
        });
    });

    /* 11) Random Track Picker */
    const pickBtn = document.getElementById("pick-track-btn");
    const pickResult = document.getElementById("random-pick-result");

    if (pickBtn && pickResult && trackCards.length > 0) {
        pickBtn.addEventListener("click", () => {
            const visibleCards = Array.from(trackCards).filter(
                (card) => card.style.display !== "none"
            );
            const pool = visibleCards.length > 0 ? visibleCards : Array.from(trackCards);

            trackCards.forEach((c) => c.classList.remove("is-picked"));
            const chosen = pool[Math.floor(Math.random() * pool.length)];
            chosen.classList.add("is-picked");

            const title = chosen.querySelector("h3")?.textContent || "Unknown Track";
            const artist = chosen.querySelector("p")?.textContent || "";
            const url = chosen.href || "#";

            pickResult.innerHTML = `
                <span>PICKED: <strong>${title}</strong> — ${artist}</span>
                <a href="${url}" target="_blank" rel="noopener noreferrer">OPEN ON SPOTIFY ↗</a>
            `;

            chosen.scrollIntoView({ behavior: "smooth", block: "center" });
        });
    }

    /* 12) Auto Archive Stats Counter */
    const statArtists = document.getElementById("stat-artists");
    const statTracks = document.getElementById("stat-tracks");
    const statAlbums = document.getElementById("stat-albums");

    if (statArtists) statArtists.textContent = String(document.querySelectorAll(".artist-card").length).padStart(2, "0");
    if (statTracks) statTracks.textContent = String(trackCards.length).padStart(2, "0");
    if (statAlbums) statAlbums.textContent = String(document.querySelectorAll(".album-card").length).padStart(2, "0");

    /* 13) One-Click Copy Email */
    const copyBtn = document.getElementById("copy-email-btn");
    const emailEl = document.getElementById("contact-email");

    if (copyBtn && emailEl) {
        copyBtn.addEventListener("click", async () => {
            const emailText = emailEl.textContent.trim();
            try {
                await navigator.clipboard.writeText(emailText);
            } catch {
                const temp = document.createElement("textarea");
                temp.value = emailText;
                document.body.appendChild(temp);
                temp.select();
                document.execCommand("copy");
                temp.remove();
            }

            copyBtn.textContent = "COPIED ✓";
            copyBtn.classList.add("is-copied");
            setTimeout(() => {
                copyBtn.textContent = "COPY EMAIL";
                copyBtn.classList.remove("is-copied");
            }, 1800);
        });
    }

    /* 14) Track Suggestion Form (Client-side Feedback) */
    const suggestForm = document.getElementById("suggest-form");
    const suggestFeedback = document.getElementById("suggest-feedback");

    if (suggestForm && suggestFeedback) {
        suggestForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const trackInput = document.getElementById("suggest-track");
            const trackVal = trackInput ? trackInput.value.trim() : "";
            if (!trackVal) return;

            suggestFeedback.textContent = `LOGGED: "${trackVal}" — THANKS FOR THE RECOMMENDATION.`;
            suggestForm.reset();
        });
    }
});
