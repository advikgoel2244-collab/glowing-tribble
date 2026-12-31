# AlbumGlow research notes

How can the software tell whether the last section of a light strip changed colour? The browser demo shows what AlbumGlow wants each section to display. The earlier Windows project explored how much of that picture a real controller could confirm.

## Project timeline

- **13–14 December 2026.** Early Windows builds followed Spotify desktop artwork. Preview testing included skipping tracks while the window was minimised. One cover produced 91% beige, leaving little room for gold and brown. That prompted a change to how much space accent colours receive.
- **15–16 December.** A Python simulator modelled 50 positions. It encoded four bytes per position, decoded the simulated signal and compared the result with the requested colours. The replay could show reversed or frozen output.
- **22–26 December.** A separate Windows build and its V2 revision added diagnostic checks. Follow-up experiments varied reply detail, network delays and session refreshes.

The creator also built several Tinkercad circuits using NeoPixel LEDs to represent aspects of the L930-5. Those circuits illustrate addressable lighting. The actual Tapo controller, firmware and network behaviour remain unverified.

## What the sources contributed

The AI-assisted research notes cite **13 distinct GitHub repositories**. Codex helped search repositories, compare implementations, write code and run simulations. The dates describe project milestones. They do not measure personal coding hours.

### Mapping the strip

[Tapo’s strip FAQ](https://www.tapo.com/au/faqs/frequently-asked-questions-about-tapo-smart-light-strip/) describes 50 sections along five metres. A [python-kasa device record](https://github.com/python-kasa/python-kasa/blob/44bf98c8c2b5fc6f2b4681348f131aa7c3c816cf/tests/fixtures/smart/L930-5%28US%29_1.0_1.1.2.json#L168-L231) reports the count separately from the ordinary device information. The [tapo SDK example](https://github.com/mihai-dinculescu/tapo/blob/6cb7313005e5d908e84368612892721bc8cae797/tapo-py/examples/tapo_l930.py#L102-L121) shows how a single endpoint can cover an entire strip. The [US L930-5 field notes](https://github.com/raymondlo84/tapo-tpap-client/blob/a288fca03393c98a5bd07589ce1f8326e213e06c/README.md#L371-L387) explain how endpoints 0 through 49 instead describe 50 separate positions.

### Choosing a command

[Tapo-Ambilight](https://github.com/NIA1995/Tapo-Ambilight/blob/ec0449ed0b4a21f53e45002186f0f5064e989e1b/docs/PROTOCOL.md#L3-L70) linked blinking to changing effect identifiers. [Tapo Studio](https://github.com/Bambob01/tapo-studio/blob/70df0845dc5e542dd5ff15fa6639277db7935aa4/CHANGELOG.md#L16-L23) reported that firmware 1.4.3 could acknowledge a lighting command without applying the colours. [Homey’s implementation](https://github.com/bhdit/homey-tapo/blob/90347abbec3a0601d08818bded8278e1498a65f7/lib/tapo/effects.ts#L1-L16) describes limits on that particular command. Together these findings supported trying segment updates with a stable identifier. [tapoviz](https://github.com/The-DarkMatter/tapoviz/blob/242c8113b7ce398d7587c23bcf3e4fc9213e9e1a/README.md#L203-L215) provided a useful comparison on the related L920-5.

### Checking motion and interruptions

[TapsyncSHP](https://github.com/shpghc123-maker/TapsyncSHP/blob/e6f1936d245f631cd0a63071e7812668cc26a27e/engine.py#L400-L431) treats small brightness changes carefully in dark areas. [Control4’s fade investigation](https://github.com/finitelabs/control4-tplink/commit/0dfa9d2b90dfbe376a0d4cc85d461047b34559c2) questioned whether direct commands respected transition times. A [30-minute test](https://github.com/iamp1000/summer-turn-the-light-off-/blob/4a06e659df9c7ba95edec882c3daea37bbc86c24/src/soak_test.py#L71-L127) checked connectivity during built-in effects, leaving continuous multicolour updates untested.

[Home Assistant Core](https://github.com/home-assistant/core/issues/172889) and [a separate Tapo integration](https://github.com/petretiandrea/home-assistant-tapo-p100/issues/966) documented connection problems. A [now-playing fix](https://github.com/georgemetaxas/now-playing/commit/61b8f6e5c90d0172147205023207c1ca20d08072) showed why reconnecting should respect a light switched off by its owner.

## The most useful failure

Three 20-minute simulations each sent 2,800 updates. In a separate test, replies froze after one minute. With full zone data, V2 stopped about 2.6 seconds later. With only an effect identifier, it sent another 210 frames before the experiment ended. An unchanged identifier can describe both a healthy animation and a frozen strip.

A physical test still needs to show the far end changing independently and the whole strip moving for several minutes without flashes or freezes.
