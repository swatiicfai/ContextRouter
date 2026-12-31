const PRESETS = {
  ma: {
    corpusTokens: 350000,
    monthlyQueries: 2000,
    latencyBudget: 12,
    volatility: "static",
    queryShape: "synthesis",
  },
  support: {
    corpusTokens: 2500000,
    monthlyQueries: 100000,
    latencyBudget: 1.5,
    volatility: "realtime",
    queryShape: "lookup",
  },
  legal: {
    corpusTokens: 180000,
    monthlyQueries: 1500,
    latencyBudget: 15,
    volatility: "static",
    queryShape: "synthesis",
  },
  docs: {
    corpusTokens: 1200000,
    monthlyQueries: 40000,
    latencyBudget: 3,
    volatility: "daily",
    queryShape: "mixed",
  },
};

const els = {
  corpusTokens: document.getElementById("corpusTokens"),
  monthlyQueries: document.getElementById("monthlyQueries"),
  latencyBudget: document.getElementById("latencyBudget"),
  volatility: document.getElementById("volatility"),
  queryShape: document.getElementById("queryShape"),
  sampleText: document.getElementById("sampleText"),
  sampleTokenInfo: document.getElementById("sampleTokenInfo"),
  applyTokensBtn: document.getElementById("applyTokensBtn"),
  corpusTokensVal: document.getElementById("corpusTokensVal"),
  monthlyQueriesVal: document.getElementById("monthlyQueriesVal"),
  latencyBudgetVal: document.getElementById("latencyBudgetVal"),
  recTitle: document.getElementById("recTitle"),
  recReason: document.getElementById("recReason"),
  recTags: document.getElementById("recTags"),
  rotRisk: document.getElementById("rotRisk"),
  bestMonthlyCost: document.getElementById("bestMonthlyCost"),
  estSavings: document.getElementById("estSavings"),
  costBars: document.getElementById("costBars"),
  matrixBody: document.getElementById("matrixBody"),
};

function fmtUsd(val) {
  if (val >= 1000) return "$" + Math.round(val).toLocaleString();
  if (val >= 10) return "$" + val.toFixed(0);
  return "$" + val.toFixed(2);
}

function estimate() {
  const corpus = Number(els.corpusTokens.value);
  const queries = Number(els.monthlyQueries.value);
  const latency = Number(els.latencyBudget.value);
  const volatility = els.volatility.value;
  const shape = els.queryShape.value;

  els.corpusTokensVal.textContent = corpus.toLocaleString();
  els.monthlyQueriesVal.textContent = queries.toLocaleString();
  els.latencyBudgetVal.textContent = latency.toFixed(1) + "s";

  // Blended pricing assumptions (illustrative USD/month)
  const ragCost = queries * 0.015;
  const tierMultiplier = corpus > 200000 ? 2.0 : 1.0;
  const longUncached = (corpus / 1_000_000) * 3.0 * tierMultiplier * queries;

  const cacheHitRate =
    volatility === "static" ? 0.85 : volatility === "daily" ? 0.55 : 0.15;
  const longCached = longUncached * (1 - 0.75 * cacheHitRate);

  // Hybrid retrieves ~30k coherent tokens (or full corpus if smaller)
  const hybridTokens = Math.min(corpus, 30000);
  const hybridCost = (hybridTokens / 1_000_000) * 3.0 * queries + queries * 0.008;

  // Latency estimates (TTFT seconds)
  const ragTtft = 0.6;
  const longTtft = Math.min(45, Math.max(2.0, (corpus / 100000) * 3.8));
  const cachedTtft = longTtft * (1 - 0.6 * cacheHitRate);
  const hybridTtft = Math.min(6.0, 0.8 + (hybridTokens / 100000) * 3.0);

  // Rot risk
  let rotLabel = "Low";
  let rotColor = "#059669";
  if (corpus >= 500000) {
    rotLabel = "High";
    rotColor = "#dc2626";
  } else if (corpus >= 150000) {
    rotLabel = "Medium";
    rotColor = "#d97706";
  }

  // Decision logic (3-axis framework)
  let rec = "Hybrid Retrieve-Then-Read";
  let reason = "";
  let tags = [];
  let chosenCost = hybridCost;

  if (corpus > 1_000_000 && shape === "lookup") {
    rec = "RAG (Retrieval-Augmented Generation)";
    reason =
      "Your corpus is massive (>1M tokens) and queries are mostly single-fact lookups. RAG keeps TTFT under 1s and slashes token costs dramatically.";
    tags = ["Sub-second TTFT", "Lowest Cost", "Dynamic Scale"];
    chosenCost = ragCost;
  } else if (latency < 2.0 && corpus > 120000) {
    rec = "RAG (Real-Time First)";
    reason =
      "Your tight latency budget (<2s TTFT) rules out raw long-context prefill at this corpus size. Use RAG with reranking for fast responses.";
    tags = ["Meets <2s SLA", "Low Cost", "Vector + BM25"];
    chosenCost = ragCost;
  } else if (corpus <= 400000 && shape === "synthesis" && volatility === "static") {
    rec = "Long-Context AI + Prompt Caching";
    reason =
      "A bounded, static corpus with cross-document synthesis queries is the sweet spot for Long-Context AI. Prompt caching cuts repeated-prefix costs while avoiding chunking loss.";
    tags = ["Zero Vector DB", "Preserves Connective Tissue", "High Cache ROI"];
    chosenCost = longCached;
  } else if (corpus <= 200000 && shape === "synthesis") {
    rec = "Long-Context AI (Direct)";
    reason =
      "Under 200k tokens, you avoid the 2x pricing tier and minimize middle-context decay. Direct long-context gives the best synthesis quality with zero infra overhead.";
    tags = ["Zero Infra", "Best Synthesis", "Under 200k Tier"];
    chosenCost = longUncached;
  } else {
    rec = "Hybrid Retrieve-Then-Read";
    reason =
      "Retrieve coherent 20k–40k token chapters/documents instead of tiny 500-token chunks, then let a long-context model synthesize across them—avoiding both chunk loss and middle-context rot.";
    tags = ["Adaptive Routing", "Best Quality/Cost Balance", "Beats Pure RAG"];
    chosenCost = hybridCost;
  }

  const savingsPct =
    longUncached > 0
      ? Math.max(0, ((longUncached - chosenCost) / longUncached) * 100)
      : 0;

  els.recTitle.textContent = rec;
  els.recReason.textContent = reason;
  els.recTags.innerHTML = tags.map((t) => `<span class="tag">${t}</span>`).join("");

  els.rotRisk.textContent = rotLabel;
  els.rotRisk.style.color = rotColor;
  els.bestMonthlyCost.textContent = fmtUsd(chosenCost);
  els.estSavings.textContent = savingsPct.toFixed(0) + "%";

  // Cost bars
  const rows = [
    { name: "RAG Pipeline", cost: ragCost, color: "#059669" },
    { name: "Hybrid Retrieve-Then-Read", cost: hybridCost, color: "#2563eb" },
    { name: "Long-Context (Cached)", cost: longCached, color: "#d97706" },
    { name: "Long-Context (Uncached)", cost: longUncached, color: "#dc2626" },
  ];
  const maxCost = Math.max(...rows.map((r) => r.cost), 1);
  els.costBars.innerHTML = rows
    .map((r) => {
      const pct = Math.max(2, (r.cost / maxCost) * 100);
      return `
        <div class="bar-row">
          <span>${r.name}</span>
          <div class="bar-track">
            <div class="bar-fill" style="width:${pct}%;background:${r.color};"></div>
          </div>
          <span class="bar-cost">${fmtUsd(r.cost)}</span>
        </div>`;
    })
    .join("");

  // Matrix table
  const matrix = [
    {
      name: "RAG",
      cost: fmtUsd(ragCost),
      ttft: ragTtft.toFixed(1) + "s",
      quality: `<span class="pill pill-amber">Moderate</span>`,
      infra: "High (Vector DB)",
    },
    {
      name: "Hybrid Retrieve-Then-Read",
      cost: fmtUsd(hybridCost),
      ttft: hybridTtft.toFixed(1) + "s",
      quality: `<span class="pill pill-green">High</span>`,
      infra: "Medium",
    },
    {
      name: "Long-Context (Cached)",
      cost: fmtUsd(longCached),
      ttft: cachedTtft.toFixed(1) + "s",
      quality:
        corpus >= 500000
          ? `<span class="pill pill-amber">Middle Rot Risk</span>`
          : `<span class="pill pill-green">Very High</span>`,
      infra: "Minimal",
    },
    {
      name: "Long-Context (Uncached)",
      cost: fmtUsd(longUncached),
      ttft: longTtft.toFixed(1) + "s",
      quality:
        corpus >= 500000
          ? `<span class="pill pill-amber">Middle Rot Risk</span>`
          : `<span class="pill pill-green">Very High</span>`,
      infra: "Zero",
    },
  ];

  els.matrixBody.innerHTML = matrix
    .map(
      (m) => `
      <tr>
        <td><strong>${m.name}</strong></td>
        <td>${m.cost}</td>
        <td>${m.ttft}</td>
        <td>${m.quality}</td>
        <td>${m.infra}</td>
      </tr>`
    )
    .join("");
}

// Event listeners
[
  els.corpusTokens,
  els.monthlyQueries,
  els.latencyBudget,
  els.volatility,
  els.queryShape,
].forEach((el) => el.addEventListener("input", estimate));

document.querySelectorAll(".preset-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const p = PRESETS[btn.dataset.preset];
    if (!p) return;
    els.corpusTokens.value = p.corpusTokens;
    els.monthlyQueries.value = p.monthlyQueries;
    els.latencyBudget.value = p.latencyBudget;
    els.volatility.value = p.volatility;
    els.queryShape.value = p.queryShape;
    estimate();
  });
});

els.sampleText.addEventListener("input", () => {
  const chars = els.sampleText.value.length;
  const est = Math.round(chars / 4);
  els.sampleTokenInfo.textContent = `${chars.toLocaleString()} chars ≈ ${est.toLocaleString()} tokens`;
});

els.applyTokensBtn.addEventListener("click", () => {
  const chars = els.sampleText.value.length;
  const rawTokens = Math.round(chars / 4);
  if (rawTokens === 0) {
    els.sampleTokenInfo.textContent = "Paste some text first to estimate tokens.";
    return;
  }
  const snapped = Math.max(10000, Math.round(rawTokens / 10000) * 10000);
  els.corpusTokens.value = Math.min(5000000, snapped);
  estimate();
  els.sampleTokenInfo.textContent =
    rawTokens < 10000
      ? `Applied ~${rawTokens.toLocaleString()} tokens (set to 10,000 min)`
      : `Applied ${snapped.toLocaleString()} tokens to Corpus Size!`;
});

// Initial render
estimate();
