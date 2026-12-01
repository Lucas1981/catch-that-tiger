# Kitty Pop

<img width="1470" height="731" alt="Screenshot 2026-11-30 at 16 55 24" src="https://github.com/user-attachments/assets/8f7fd5d5-d0cd-4c05-8380-2c3c1658df26" />

Deployed here: https://zzp-online-marketing.nl/kitty-pop/

I had this idea for a game many years ago, but couldn't really do gradual scrolling or movement yet. So I figured I'd try it again now. It actually worked out quite nicely and it's a good challenge I think. People I let it play have the "just one more try" reaction to it when they die and make euphoric sounds when they win, that's sort of an endorsement to me. The whole feel of the game is quite Pac-Man-ish in a way.

I used the PixiJS library for this and Cursor's LLMs to code it. I somewhat regret this now tbh, I could have also just gone vanilla and code it by hand - it's not that difficult to set the whole thing up I think. But okay, here we are. I'll finish it this way as well. I drew or cut out the artifacts myself, although I used an LLM to automate the cutting, scaling, color fills, all of that rote grunt work that doesn't require creative input. I think I feel okay about using it for this without it getting in the way of the creative process.

I made very elaborate art work for this game at first but it was slowing me down and holding me back. Then I played some Bomberman on the NES and was reminded oh yeah, things don't have to be so complicated and can be all fantasy. Then at work (Miro at the time) I saw someone had put googly eyes on a frisbee and that was it.

To be honest, I kind of regret vibe-engineering this whole thing now. I should have just taken one of my old engines and beef it - perhaps with LLM guidance - rather than let LLM just do all the work. I feel alienated now from the whole thing, which sucks. I don't even know where the speed of the agents is managed right now tbh. In keeping with 2026/2027 trends, I also am not sure I'd use PixiJS or Howler or any other framework like that and just go for the vanilla APIs that the modern browsers provide. Saves hassle and bloat.

Also a note on art direction. I wanted to use textured cutout for the grid and the baddies, but I'd not do it again now I think. The granularity of the texture just doesn't translate very well on the screen and it just becomes noisy. It reminded me of the game Top Banana where the background is so noisy you can't really tell what is background and what is foreground. One lesson learned from this: keep the level components very clean so the player knows what to focus on. It worked pretty well for the player and prey characters though. Probably art direction is a good idea to give more love anyway, right now I just have some idea and smash stuff together from different media - cut-out, hand-drawn, stop-motion - and go with whatever comes out.

Some things I still want to fix:

- [x] Hit box of the player. It seems too high right now.
- [x] Change the copy in the game that's now still all about mice.
- [x] Title screen. It can be a simple drawing of the title (which I still haven't decided on) and then all the agents just in a row, to a black screen, since it's all pretty pac-man ish anyway.
- [x] Add sounds. I was thinking of a popping sound when you catch a baddy. Not sure about the other ones. I'd have to get one for:
  - [x] Title screen
  - [x] Game start
  - [x] Catching prey (pop)
  - [x] Getting caught (meow)
  - [x] Winning the game (purr)
- [ ] Optional: add some music. Probably something mod-based.
