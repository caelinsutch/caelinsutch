# Caelin

I make playful software experiments. Each one starts with a gesture and ends with something a laptop has no business doing.

![High Rise, an apartment tower running on an orange cushion](site/gallery/rise-wide.png)

## Start here

Run this from the repository root with Bun and Python 3 installed.

```sh
bun run --cwd packages/brand preview
```

Open [Work](http://127.0.0.1:48321/), [the identity sheet](http://127.0.0.1:48321/#identity), [the Theremin demo](http://127.0.0.1:48321/bars/#top) or [the original studies](http://127.0.0.1:48321/studies/#gags). Edit the HTML in [site](site/) and refresh. The preview binds to localhost. The production website in `apps/web` has its own release process.

[Decisions](DECISIONS.md) records what Caelin chose, what changed and what still needs review. Update that log and this guide together when a decision changes.

## What stays familiar

| Element           | Direction                                                                                                                                                  |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Name              | Caelin. Write in first person. Use Caelin Sutch where a full credit helps.                                                                                 |
| Wordmark          | Stock upright Fraunces 900 with natural spacing. Keep the final n untouched.                                                                               |
| Type              | Space Grotesk for supporting copy and navigation. Start at 16–18px for body text and 14–15px for navigation.                                               |
| Color             | **Orange #FC6703** · RGB 252, 103, 3. Use ink #151515 on orange. Keep the page white and let the illustrations carry the other colors.                     |
| Voice             | Describe one physical action plainly. Let the picture deliver the joke. “Tilt your laptop to stack a tower. Try to keep a steady hand.”                    |
| Experiment header | White top bar with Caelin at left, project name centered and All experiments ↗ at right. Both links return to Work. Omit the placement picker in releases. |

Import `@caelinsutch/brand/brand.css` from a workspace that declares `"@caelinsutch/brand": "workspace:*"`. It exports [shared CSS variables and the .caelin-wordmark class](site/brand.css). The two local variable fonts ship with their [Fraunces](site/fraunces-LICENSE.txt) and [Space Grotesk](site/space-grotesk-LICENSE.txt) licenses. Preserve the licenses when copying fonts.

## Art direction · Sight Gags

![A train in a knitted hat and an ear boxing a sound wave](site/gallery/pair.png)

Pick a familiar object. Give it one improbable physical problem. Use an orange prop to solve it badly. A few ink strokes should tell you which way it moves.

- **High Rise** balances concrete buildings on an inflatable cushion. The foundation runs away.
- **Snow Globe** puts a woolly hat on a steam train. Leave a hole for the chimney.
- **Theremin** gives an ear a boxing glove. The waveform crumples on impact.
- **About** puts a [laptop on a spring](site/gallery/spring.png).

Mix halftone photography, 3D, pencil and ink freely. Make them touch, bend or support one another. Try a soft paper ground in butter yellow, sky blue, peach or pistachio. Keep words out of the art so the page can reflow.

## Adding an experiment

1. Write the gesture and payoff in one sentence. Label the project as a concept, demo or release.
2. Make a square cover. For a feature, also compose a wide image around 2.35:1 with space on the left for live text. Keep the entire gag legible on a phone.
3. Add the card and dialog copy in [site/index.html](site/index.html). The current two square covers share a single image. Give new projects their own assets.
4. Start from the [top bar](site/bars/index.html). Point both home links at the actual Work URL if the experiment lives on another domain.
5. Check phone and desktop widths, keyboard focus, Escape, Back and direct links. Confirm the feature stays readable and all controls work without a sensor.

The AI-generated collages are concept art. Review final art, copy and interaction claims before publishing.
