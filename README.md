# ContextRouter

**Live Demo:** [https://swatiicfai.github.io/ContextRouter/](https://swatiicfai.github.io/ContextRouter/)  
**Demo Video:** [Watch on LinkedIn](https://www.linkedin.com/posts/swati-gupta-15289624_irys-ai-rag-ugcPost-7544462575527444480-36Dm/)

**Interactive 3-axis router & unit-economics simulator for RAG, Long-Context AI, Prompt Caching, and Hybrid Retrieve-Then-Read architectures.**

Built for **IRYS Hackathon — Challenge 02: Build & Contribute** (companion open-source tool to the Challenge 01 research teardown *"The Effective Context Trap"*).

## Why This Exists

Teams building AI products face a constant architectural question:
> *Should we use RAG, raw Long-Context AI, Prompt Caching, or a Hybrid Retrieve-Then-Read pipeline?*

Marketing claims focus on raw token limits (1M+ tokens), while production teams run into **middle-context accuracy decay**, **15–45s TTFT latency**, and **8x–1,000x higher uncached token costs**.

**ContextRouter** turns that trade-off into an instant, interactive decision tool.

## Features

- **3-Axis Architecture Router**: Recommends the best pattern based on **Corpus Size**, **Corpus Volatility**, **Query Shape**, and **Latency Budget**.
- **Real-Time Unit Economics**: Compares monthly costs across RAG, Hybrid Retrieve-Then-Read, Cached Long-Context, and Uncached Long-Context (including >200k tier pricing multipliers).
- **Middle-Context Rot Risk Indicator**: Flags when a corpus crosses reliability thresholds inspired by `RULER`, `LongBench v2`, `NoLiMa`, and `MRCRv2`.
- **Sample Text Token Estimator**: Paste any text to estimate token count (`~4 chars/token`) and apply it directly to the simulator.
- **One-Click Industry Presets**: *M&A Data Room*, *Support Chatbot*, *Legal Contract Audit*, and *Live Product Docs*.
- **Zero Dependencies**: Pure HTML/CSS/JS — runs locally or deploys to GitHub Pages / Vercel / Netlify in seconds.

## Quick Start

Open `index.html` directly in any browser — no build step or API keys required.

```bash
git clone https://github.com/swatiicfai/ContextRouter.git
cd ContextRouter
# Open index.html in your browser
```

## License

MIT License — see [LICENSE](LICENSE).
