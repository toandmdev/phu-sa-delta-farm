// Twenty feats. Each test reads the save's stats; systems/featTracker.js checks them after every action and each dawn.

export const FEATS = [
  { id: 'first_till', name: 'Broken Ground', text: 'Till your first plot.', test: (s) => s.stats.tilled >= 1 },
  { id: 'first_harvest', name: 'First Basket', text: 'Harvest a crop.', test: (s) => s.stats.harvested >= 1 },
  { id: 'harvest50', name: 'Full Baskets', text: 'Harvest 50 crops.', test: (s) => s.stats.harvested >= 50 },
  { id: 'harvest250', name: 'Delta Granary', text: 'Harvest 250 crops.', test: (s) => s.stats.harvested >= 250 },
  { id: 'earn1k', name: 'Paper Money', text: 'Earn 1,000 xu.', test: (s) => s.stats.earned >= 1000 },
  { id: 'earn10k', name: 'Silk Purse', text: 'Earn 10,000 xu.', test: (s) => s.stats.earned >= 10000 },
  { id: 'fair500', name: 'Fair Day', text: 'Sell 500 xu in one market fair.', test: (s) => s.stats.bestFair >= 500 },
  { id: 'all_land', name: 'Whole Islet', text: 'Own all five fields.', test: (s) => s.fields.length >= 5 },
  { id: 'all_tools', name: 'Master Kit', text: 'Own the plough, sprinkler and steel sickle.', test: (s) => s.upgrades.hoe3 && s.upgrades.can3 && s.upgrades.sickle2 },
  { id: 'wheel', name: 'Turning Water', text: 'Build a water wheel.', test: (s) => !!s.upgrades.wheel1 },
  { id: 'flood_rice', name: 'Rice Loves Water', text: 'Harvest rice that grew through the flood.', test: (s) => s.stats.floodRice >= 1 },
  { id: 'lotus', name: 'Lotus Bloom', text: 'Harvest a lotus.', test: (s) => (s.stats.byCrop.lotus || 0) >= 1 },
  { id: 'no_loss', name: 'Read the River', text: 'Pass the flood without losing a crop.', test: (s) => s.stats.floodPassed && s.stats.floodLost === 0 },
  { id: 'silt', name: 'Gift of Silt', text: 'Grow a crop on fresh silt.', test: (s) => s.stats.siltGrown >= 1 },
  { id: 'animals4', name: 'Full Yard', text: 'Keep hens, ducks, fish and a buffalo.', test: (s) => s.upgrades.ducks && s.upgrades.pond && s.upgrades.buffalo },
  { id: 'all_crops', name: 'Thirteen Kinds', text: 'Harvest all 13 crops.', test: (s) => Object.keys(s.stats.byCrop).length >= 13 },
  { id: 'neighbour', name: 'Good Neighbour', text: 'Finish one villager story.', test: (s) => s.stats.storiesDone >= 1 },
  { id: 'village', name: 'Whole Canal', text: 'Finish all five stories.', test: (s) => s.stats.storiesDone >= 5 },
  { id: 'big_day', name: 'Golden Day', text: 'Earn 1,000 xu in one day.', test: (s) => s.stats.bestDay >= 1000 },
  { id: 'tet', name: 'Welcome Tết', text: 'Reach Tết with the altar full.', test: (s) => s.stats.tetDone },
];
