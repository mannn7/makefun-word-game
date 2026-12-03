# LADDER RESCUE — 7 rungs, one letter per step, 84 m to the stranded word

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mannn7/makefun-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/mannn7/makefun-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game people want to play: climb a tower of words to rescue a stranded
climber. Every step changes exactly ONE letter and must be a real word.
Climb 7 rungs — 84 metres — before the timer runs out. One wrong word cracks
a rung; three cracks and you fall.

## How to play

- The tower shows the START word at the bottom and the TARGET word at the top.
- Type a 3-letter word and press ENTER. It must be a real word that differs
  from the word below it by exactly ONE letter.
- A good climb moves the climber up one rung: +40 points, streak bonus grows.
- A bad word (not a word, or more than one letter changed) cracks a rung.
  Three cracks and the climber falls — game over.
- The last rung before the top must also be one letter away from the TARGET.
- HINT (H key or button) reveals the first letter of a valid next word:
  −25 points, streak resets, 3 hints per game.
- Timer: 90 seconds per tower. Reach the top in time and the climber is
  RESCUED — time bonus added, next tower is taller.

## Difficulties

- EASY: 4 rungs, 48 m, 120 seconds
- NORMAL: 7 rungs, 84 m, 90 seconds (the classic ladder)
- HARD: 10 rungs, 120 m, 75 seconds

## Controls

- Keyboard: type letters, BACKSPACE to erase, ENTER to climb, H for hint,
  R to restart, 1/2/3 to pick a difficulty on the title screen.
- Mouse: click the on-screen buttons (START, HINT, difficulty, CLIMB).

## The twist

Word ladders, not word guessing. There is no hidden target word to guess —
the target is printed at the top from the start. The puzzle is the PATH:
every rung must be a real word exactly one letter away from its neighbour,
so the player is building a bridge of words, one letter at a time, while
the clock burns and every mistake physically cracks the tower.

## Run it

Serve `game/` with any static server and open `game/index.html` in desktop
Chrome. No network, no install, no build step.

## Entry

Built for the make.fun bounty:
https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01
