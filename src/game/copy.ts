/**
 * What the game page says about itself, under the board. Free of React, so the page, its FAQPage markup
 * (vite.config.ts) and its markdown version (src/lib/md/registry.ts) all say the same thing.
 */
export const GAME_ABOUT =
  'Tic tac toe against a real person, somewhere else in the world, matched at random. You see the flag of the country they are connecting from and nothing else: there are no names, no chat and no accounts. The room forgets a match when it ends and only adds one to its count of finished rounds.';

export const GAME_STEPS: { title: string; body: string }[] = [
  { title: 'Find a match', body: 'Press the button and give it a few seconds. If a person is waiting you are paired with them; if not, the practice partner steps in, and it is always labelled Bot.' },
  { title: 'Take turns', body: 'X goes first, and three in a row wins. Each move has 30 seconds on the clock; run out and the other side wins on time.' },
  { title: 'Play again, or move on', body: 'A rematch starts only when you both ask for one. Next opponent finds someone else, and Leave match tells the other side that you have gone.' },
];

export const GAME_FAQ: { q: string; a: string }[] = [
  { q: 'Do I need an account?', a: 'No. There is nothing to sign up for and nothing to install. Open the page, press Find a match and play, on a phone or a computer.' },
  { q: 'Who am I playing?', a: 'Another visitor to this page, picked at random from whoever is waiting. All you learn about them is a country flag, and all they learn about you is yours.' },
  { q: 'What is the practice partner?', a: 'A simple computer player for when nobody else is waiting. It shows as Bot where a person would show a flag, so you always know which one you have. After that round, press Next opponent to look for a person again.' },
  { q: 'What happens if I close the tab?', a: 'You leave the match, and the other player is told that their opponent left. Opening the page again starts fresh; a match cannot be picked up where it stopped.' },
  { q: 'Is anything stored about me?', a: 'The game stores no name, no address and no record of your matches. Your wins and losses are counted in your own tab and are gone when you close it. The room keeps a single number, how many rounds have been finished in total. The page view itself is counted without cookies, like the rest of the site.' },
];
