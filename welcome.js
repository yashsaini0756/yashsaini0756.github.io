(() => {
  "use strict";
  const gate = document.querySelector("#welcome-gate");
  if (!gate || typeof gate.showModal !== "function") return;
  const key = "ys-welcome-seen-v1";
  let seen = false;
  try { seen = sessionStorage.getItem(key) === "1"; } catch {}
  const close = () => {
    gate.close();
    try { sessionStorage.setItem(key, "1"); } catch {}
  };
  document.querySelector("#gate-close").addEventListener("click", close);
  document.querySelector("#gate-explore").addEventListener("click", close);
  document.querySelector("#gate-contact").addEventListener("click", () => {
    close();
    location.hash = "contact";
    document.querySelector("#contact h2")?.focus({preventScroll:true});
  });
  gate.addEventListener("cancel", () => { try { sessionStorage.setItem(key, "1"); } catch {} });
  gate.addEventListener("click", e => { if (e.target === gate) close(); });
  document.querySelector("#reopen-gate").addEventListener("click", () => gate.showModal());
  if (!seen) gate.showModal();
})();

