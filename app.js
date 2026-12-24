(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const menu = $(".menu-toggle");
  const nav = $("#navigation");
  const closeMenu = () => {
    menu.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
  };
  menu.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".site-header")) closeMenu();
  });
  $("#year").textContent = new Date().getFullYear();

  const filters = [...document.querySelectorAll("[data-filter]")];
  const projects = [...document.querySelectorAll(".project")];
  filters.forEach((button) => button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    filters.forEach((b) => {
      const active = b === button;
      b.classList.toggle("selected", active);
      b.setAttribute("aria-pressed", String(active));
    });
    projects.forEach((p) => { p.hidden = filter !== "all" && !p.dataset.categories.split(" ").includes(filter); });
  }));

  const descriptions = {
    assistant: "An Android voice assistant using Gemini for responses, text-to-speech for spoken output, app controls and conversation memory. Basic commands can work offline.",
    reply: "An Android notification listener that proposes WhatsApp replies in Hinglish and playful styles. Built with Kotlin and Gemini.",
    salon: "A conversational website agent for Dermasheen Salon that helps visitors ask questions and start a booking conversation.",
    retina: "Freelance responsive layout improvements for PinkCityRetina, with attention to phone, tablet and desktop breakpoints."
  };
  const dialog = $("#project-dialog");
  document.querySelectorAll("[data-project]").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".project");
      $("#dialog-title").textContent = card.querySelector("h3").textContent;
      $("#dialog-description").textContent = descriptions[button.dataset.project] || "";
      const tags = $("#dialog-tags");
      tags.replaceChildren(...[...card.querySelectorAll(".tags span")].map((tag) => tag.cloneNode(true)));
      if (typeof dialog.showModal === "function") dialog.showModal();
    });
  });
  $(".close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });

  if ("IntersectionObserver" in window) {
    const links = [...nav.querySelectorAll("a")];
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) links.forEach((link) => {
          if (link.hash === `#${entry.target.id}`) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-20% 0px -65% 0px" });
    document.querySelectorAll("main section[id]").forEach((section) => observer.observe(section));
  }
  $(".copy-link").addEventListener("click", async (e) => {
    const button = e.currentTarget;
    const url = new URL("./", location.href).href;
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = "Link copied";
      setTimeout(() => { button.textContent = "Copy portfolio link"; }, 2200);
    } catch { window.prompt("Copy portfolio link", url); }
  });

  const form = $("#contact-form");
  const status = $(".form-status");
  const fallback = $(".email-fallback");
  const updateFallback = () => {
    const data = new FormData(form);
    const subject = "Portfolio contact from " + (data.get("name") || "visitor");
    const body = (data.get("message") || "") + "\n\nFrom: " + (data.get("email") || "");
    fallback.href = "mailto:yashsaini0756@gmail.com?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  };
  form.addEventListener("input", updateFallback);
  updateFallback();
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    const submit = form.querySelector("button[type=submit]");
    submit.disabled = true;
    status.textContent = "Sending…";
    fallback.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST", headers: { Accept: "application/json" },
        body: new FormData(form), signal: controller.signal
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error("Submission rejected");
      form.reset();
      updateFallback();
      status.textContent = "Message sent. Thank you!";
    } catch {
      updateFallback();
      status.textContent = "We could not confirm delivery. Your message is still here. Try again or email directly.";
      fallback.hidden = false;
    } finally {
      clearTimeout(timeout);
      submit.disabled = false;
    }
  });
})();
