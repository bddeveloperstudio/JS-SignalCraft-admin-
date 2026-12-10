const ideaEl = document.getElementById("ideaPrompt");
const presetEl = document.getElementById("designPreset");
const outEl = document.getElementById("codeOutput");
const countEl = document.getElementById("genCount");
const presetLabelEl = document.getElementById("presetLabel");
const serverStateEl = document.getElementById("serverState");
const bridgeStatusEl = document.getElementById("bridgeStatus");

let count = 1;

function buildLocalTemplate(preset, ideaText) {
  const title = ideaText.trim() ? ideaText.trim().slice(0, 48) : "JS SignalCraft Project";
  return `<!DOCTYPE html>
<html lang="bn">
<head><meta charset="UTF-8"><title>${title}</title></head>
<body style="background:#070b14;color:#e8eefc;font-family:sans-serif;padding:24px">
  <h1>${title}</h1>
  <p>Preset: ${preset}</p>
  <section style="background:#0e1628;padding:16px;border-radius:12px;border:1px solid #1e2f52">
    Ready for your custom sections & features.
  </section>
</body>
</html>`;
}

async function generateSite() {
  const preset = presetEl.value;
  const prompt = ideaEl.value.trim();
  presetLabelEl.textContent = preset;

  const runtimeAi = window.JSSC_RUNTIME?.aiConfig;
  if (runtimeAi?.enabled && runtimeAi?.serverUrl) {
    serverStateEl.textContent = "Server Linked";
    bridgeStatusEl.textContent = "Server Connected";
    try {
      const res = await fetch(runtimeAi.serverUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": runtimeAi.bridgeToken ? `Bearer ${runtimeAi.bridgeToken}` : ""
        },
        body: JSON.stringify({ preset, prompt, model: runtimeAi.model })
      });
      if (res.ok) {
        const data = await res.json();
        outEl.textContent = data.html || buildLocalTemplate(preset, prompt);
      } else {
        outEl.textContent = buildLocalTemplate(preset, prompt);
      }
    } catch {
      outEl.textContent = buildLocalTemplate(preset, prompt);
    }
  } else {
    outEl.textContent = buildLocalTemplate(preset, prompt);
  }

  count += 1;
  countEl.textContent = String(count);
}

document.getElementById("generateBtn").onclick = generateSite;
outEl.textContent = buildLocalTemplate("cyber-dashboard", "JS SignalCraft Dashboard");