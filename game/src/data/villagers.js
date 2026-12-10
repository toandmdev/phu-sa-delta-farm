// Five neighbours on the canal, each with a three-part story told through what they ask you to grow.
// A beat with a choice branches: the pick changes the reward and the next line.

export const VILLAGERS = [
  {
    id: 'ba_tu', name: 'Bà Tư', role: 'grandmother next door', color: '#9b4d3a', hat: '#d9c79a',
    beats: [
      { day: 2, item: 'chili', qty: 6, reward: 120, ask: 'My canh chua needs heat, child. Six chilies?', thanks: 'Ah, it burns the right way. Your mother grew them like this.' },
      { day: 9, item: 'lemongrass', qty: 6, reward: 160, ask: 'Lemongrass for the altar soup. Six stalks.',
        choice: { prompt: 'Bà Tư offers her old seed jar or a purse.', a: { label: 'Seed jar', seeds: { taro: 4, lotus: 2 }, line: 'Plant these where the water sits. They remember the flood.' }, b: { label: 'Purse', coins: 220, line: 'Spend it on the land, then. Land stays.' } } },
      { day: 30, item: 'marigold', qty: 8, reward: 400, ask: 'Tết is close. Eight marigolds for the ancestors?', thanks: 'The altar glows. The house is a home again.' },
    ],
  },
  {
    id: 'chu_sau', name: 'Chú Sáu', role: 'fisherman on the canal', color: '#2f5f7a', hat: '#c9b178',
    beats: [
      { day: 4, item: 'spinach', qty: 8, reward: 110, ask: 'Rau muống for the crew. Eight bunches.', thanks: 'The boys ate it with fish sauce and fought over the last.' },
      { day: 15, item: 'rice', qty: 6, reward: 260, ask: 'The flood comes in a week. Six sacks of rice before it?',
        choice: { prompt: 'Chú Sáu can lend you his ducks or teach you to read the river.', a: { label: 'Ducks', animal: 'duck', line: 'They swim your flooded paddy and lay twice.' }, b: { label: 'River sense', coins: 300, line: 'Low fields: plant rice and lotus before day 21.' } } },
      { day: 26, item: 'lotus', qty: 3, reward: 420, ask: 'Lotus for my daughter\'s wedding. Three blooms.', thanks: 'She cried. Good tears.' },
    ],
  },
  {
    id: 'thay_ba', name: 'Thầy Ba', role: 'schoolteacher', color: '#465a2f', hat: '#e3d9b4',
    beats: [
      { day: 6, item: 'corn', qty: 4, reward: 280, ask: 'Grilled corn for the class trip. Four cobs.', thanks: 'Thirty children, one cob each, nobody counted right.' },
      { day: 18, item: 'potato', qty: 6, reward: 230, ask: 'Sweet potatoes for the rainy-day lunch. Six?', thanks: 'Warm hands, full bellies, quiet lessons.' },
      { day: 34, item: 'pumpkin', qty: 3, reward: 450, ask: 'Pumpkins for the Tết fair lanterns. Three.', thanks: 'The lanterns grin all along the canal.' },
    ],
  },
  {
    id: 'anh_bay', name: 'Anh Bảy', role: 'water-wheel builder', color: '#7a4a24', hat: '#b89a5a',
    beats: [
      { day: 8, item: 'bean', qty: 8, reward: 150, ask: 'Mung beans for chè. Eight handfuls, I build better on sugar.', thanks: 'Sweet. Tomorrow the wheel turns smoother.' },
      { day: 20, item: 'sugarcane', qty: 2, reward: 520, ask: 'Two canes. Nước mía for the whole work crew.',
        choice: { prompt: 'Anh Bảy offers a discount on his wheels or a cash fee.', a: { label: 'Wheel discount', discount: 'wheel1', line: 'Half price on the first water wheel. Shake on it.' }, b: { label: 'Cash', coins: 280, line: 'Cash, then. Wheels can wait.' } } },
      { day: 32, item: 'taro', qty: 4, reward: 480, ask: 'Taro for my mother\'s chè môn. Four roots.', thanks: 'She says you farm like the old days.' },
    ],
  },
  {
    id: 'ut_hoa', name: 'Út Hoa', role: 'market-boat girl', color: '#b4385a', hat: '#e9dcae',
    beats: [
      { day: 3, item: 'egg', qty: 5, reward: 90, ask: 'Five eggs for my bánh flan, farmer.', thanks: 'Sold out by noon. Come sell with me.' },
      { day: 13, item: 'dragonfruit', qty: 4, reward: 380, ask: 'Thanh long sells to the tourists. Four?', thanks: 'Pink fruit, pink profits.' },
      { day: 37, item: 'fish', qty: 2, reward: 360, ask: 'Two catfish for the year-end clay pot. Please?', thanks: 'Cá kho tộ for Tết. You saved my family dinner.' },
    ],
  },
];

export const VILLAGER_BY_ID = Object.fromEntries(VILLAGERS.map((v) => [v.id, v]));
