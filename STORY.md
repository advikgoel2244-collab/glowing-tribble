# Why I made AlbumGlow

In one of my early AlbumGlow tests, almost the entire strip turned beige. The preview gave beige 91% of the space, gold 6% and brown 3%. Those numbers made sense if you counted pixels. They missed what made the artwork interesting to me.

I wanted the lights in my room to look like the album I was listening to. I started with a Windows preview that picked up the artwork from Spotify. I tried skipping songs, switching albums and leaving the window minimised. One version scattered the colours so much that the strip looked cluttered. An earlier version lined them up a little too neatly. I wanted something in between, where a small patch of colour could move around without getting lost.

The first Windows builds date to December 13, 2026. By January 1, 2027, the project had grown over about 19 days. I used NeoPixel LEDs in Tinkercad to build different circuits representing how sections of a Tapo L930-5 might behave. That helped me think about a five-metre strip as 50 separate positions. A Python simulator also let me compare requested colours with simulated output.

The hardest question was how to tell whether the last light actually changed. The AI-assisted research notes cite 13 GitHub repositories. One developer reported that a controller could accept a command and leave the lights unchanged. In a separate simulation, an effect ID stayed the same even when the simulated feedback froze. The software sent another 210 updates without spotting the problem. I still need a real strip test to know how the hardware behaves.

That’s why I wanted a browser version anyone could try. Drop in a cover, switch between Balanced and Classic, then pause on a colour you like. The browser picks a few colours and changes how much room they have along the strip. I can see where that tiny gold accent ended up.

I chose the idea, built the Tinkercad circuits, tested the Windows preview and directed the colour changes. I used Codex extensively for research, implementation, tests and help writing this account. The timeline describes elapsed days. Hackatime tracks coding time separately.
