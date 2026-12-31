// Which muscles each exercise lights. Three levels only: 1 = main, .6 = helper, .3 = slight.
// Checked against published sources on 31 Dec 2026, not by a coach.
globalThis.LEVELS = (() => { const L = (main, helper = [], slight = []) => Object.fromEntries([...slight.map(g => [g, .3]), ...helper.map(g => [g, .6]), ...main.map(g => [g, 1])]); return {
  squat: L(['quadriceps'], ['glutes', 'hip_adductors'], ['hamstrings', 'lower_back', 'core']),
  lunge: L(['quadriceps'], ['glutes', 'hamstrings'], ['hip_adductors', 'core']),
  deadlift: L(['glutes', 'lower_back'], ['hamstrings', 'quadriceps'], ['upper_back', 'lats', 'traps', 'forearms', 'core']),
  bench: L(['chest'], ['triceps', 'shoulders']),
  row: L(['upper_back', 'lats'], ['rear_deltoids', 'biceps'], ['lower_back', 'forearms']),
  press: L(['shoulders'], ['triceps'], ['chest', 'traps', 'serratus', 'core']),
  curl: L(['biceps'], ['forearms'], ['shoulders'])}; })();
