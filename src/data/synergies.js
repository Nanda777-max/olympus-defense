// Pairs of gods that help each other.
export const SYNERGIES = {
  surge:   { name: 'Storm Surge', gods: ['poseidon', 'zeus'], text: 'Lightning deals +25% to enemies slowed by Poseidon and jumps one square further.', dmg: 1.25, jump: 1 },
  council: { name: 'War Council', gods: ['athena', 'ares'],   text: "An Ares tower inside Athena's range attacks 15% faster.", speed: 1.15 },
  hunt:    { name: 'Moonlit Hunt', gods: ['artemis', 'apollo'], text: 'Enemies hit by both twins within 2 seconds take 20% more damage.', dmg: 1.2, secs: 2 },
};
