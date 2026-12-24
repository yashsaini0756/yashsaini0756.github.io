(() => {
  "use strict";
  const examples = {
    agent: {
      file: "agent.js",
      code: `async function runAgent(task, tools, signal) {
  const history = [];

  for (let step = 0; step < 8; step++) {
    signal?.throwIfAborted();
    const state = await tools.observe();
    const action = await tools.plan({
      task, state, history
    });
    if (action.done) return history;
    if (!tools.allowed(action)) {
      throw new Error("Action rejected");
    }
    const result = await tools.execute(action);
    history.push({ action, result });
  }
  return history;
}`,
      steps: ["Observe state", "Plan next action", "Validate action", "Execute tool", "Verify result"]
    },
    web: {
      file: "interface.js",
      code: `function mountSearch(input, render, items) {
  const update = () => {
    const query = input.value
      .trim().toLowerCase();

    const matches = items.filter(item =>
      item.title.toLowerCase().includes(query)
    );
    render(matches);
  };

  input.addEventListener("input", update);
  update();
  return () =>
    input.removeEventListener("input", update);
}`,
      steps: ["Read input", "Normalize query", "Filter data", "Render results", "Update interface"]
    },
    android: {
      file: "DeviceState.kt",
      code: `data class DeviceState(
    val connected: Boolean = false,
    val message: String = "Idle"
)

class DeviceStore {
    private val _state =
        MutableStateFlow(DeviceState())
    val state = _state.asStateFlow()

    fun onConnected() {
        _state.update {
            it.copy(
                connected = true,
                message = "Ready"
            )
        }
    }
}`,
      steps: ["Receive event", "Validate state", "Update store", "Emit state", "Render UI"]
    }
  };
  Object.assign(examples, window.CODE_EXAMPLES || {});
  const $ = s => document.querySelector(s);
  const tabs = [...document.querySelectorAll("[data-mode]")];
  let mode = "agent", timer = null, step = 0;
  const code = $("#code-view"), list = $("#flow-steps"), status = $("#flow-status");
  const run = $("#run-flow");
  function stop() {
    if (timer !== null) clearInterval(timer);
    timer = null; step = 0; run.textContent = "▶ Run";
  }
  function highlight(source) {
    code.replaceChildren();
    const tokens = source.split(/("[^"\n]*"|\b(?:async|await|function|const|let|for|if|return|throw|new|class|val|fun|private|data|true|false|import|from|def|in|int|auto|public|static|void|using|namespace|include|struct)\b|\b\d+\b)/g);
    tokens.forEach((token, index) => {
      if (!token) return;
      const span = document.createElement("span");
      span.className = index % 2 ? (token.startsWith('"') ? "tok-string" : /^\d/.test(token) ? "tok-number" : "tok-key") : "";
      span.textContent = token; code.appendChild(span);
    });
  }
  function render() {
    stop();
    const example = examples[mode];
    $("#code-file").textContent = example.file;
    highlight(example.code);
    const sourceLink = $("#source-link");
    sourceLink.hidden = !example.source;
    if (example.source) { sourceLink.href = example.source; sourceLink.download = example.file; }
    list.replaceChildren(...example.steps.map((name, i) => {
      const li = document.createElement("li");
      const num = document.createElement("span"); num.textContent = String(i+1).padStart(2,"0");
      const label = document.createElement("b"); label.textContent = name;
      li.append(num,label); return li;
    }));
    status.textContent = "Ready to simulate.";
    tabs.forEach(t=>t.setAttribute("aria-pressed",String(t.dataset.mode===mode)));
  }
  tabs.forEach(t=>t.addEventListener("click",()=>{mode=t.dataset.mode;render();}));
  run.addEventListener("click",()=>{
    if(timer!==null){stop();status.textContent="Simulation stopped.";return;}
    [...list.children].forEach(n=>n.className="");
    step=0;run.textContent="■ Stop";
    const advance=()=>{
      const nodes=[...list.children];
      if(step>0)nodes[step-1].className="complete";
      if(step===nodes.length){stop();status.textContent="Simulation complete.";return;}
      nodes[step].className="current";status.textContent="Step "+(step+1)+" / "+nodes[step].querySelector("b").textContent;step++;
    };
    timer=setInterval(advance,650);advance();
  });
  $("#copy-code").addEventListener("click",async e=>{
    const button=e.currentTarget;
    try {await navigator.clipboard.writeText(examples[mode].code);button.textContent="Copied";}
    catch {button.textContent="Copy unavailable";}
    setTimeout(()=>{button.textContent="Copy code";},2000);
  });
  render();
})();
