export type StickerCategory =
  | 'Christmas'
  | 'School'
  | 'Educational Icons'
  | 'Animals'
  | 'Food'
  | 'Nature'
  | 'Emotions'
  | 'Decorations'
  | 'Numbers & Symbols'
  | 'Cute Characters';

export interface StickerDefinition {
  id: string;
  category: StickerCategory;
  label: string;
  emoji?: string;
  svgPath?: string;
  svgColor?: string;
}

export const STICKER_CATEGORIES: StickerCategory[] = [
  'Christmas',
  'School',
  'Educational Icons',
  'Animals',
  'Food',
  'Nature',
  'Emotions',
  'Decorations',
  'Numbers & Symbols',
  'Cute Characters',
];

export const STICKER_LIBRARY: StickerDefinition[] = [
  // Christmas
  { id: 'xmas-tree', category: 'Christmas', label: 'Christmas Tree', emoji: '🎄' },
  { id: 'xmas-santa', category: 'Christmas', label: 'Santa Claus', emoji: '🎅' },
  { id: 'xmas-gift', category: 'Christmas', label: 'Wrapped Gift', emoji: '🎁' },
  { id: 'xmas-snowflake', category: 'Christmas', label: 'Snowflake', emoji: '❄️' },
  { id: 'xmas-bell', category: 'Christmas', label: 'Holiday Bell', emoji: '🔔' },
  { id: 'xmas-star', category: 'Christmas', label: 'Gold Star', emoji: '🌟' },
  { id: 'xmas-deer', category: 'Christmas', label: 'Reindeer', emoji: '🦌' },
  { id: 'xmas-snowman', category: 'Christmas', label: 'Snowman', emoji: '⛄' },
  { id: 'xmas-sock', category: 'Christmas', label: 'Stocking', emoji: '🧦' },
  { id: 'xmas-candle', category: 'Christmas', label: 'Warm Candle', emoji: '🕯️' },

  // School
  { id: 'sch-books', category: 'School', label: 'Stack of Books', emoji: '📚' },
  { id: 'sch-pencil', category: 'School', label: 'Pencil', emoji: '✏️' },
  { id: 'sch-notebook', category: 'School', label: 'Notebook', emoji: '📓' },
  { id: 'sch-backpack', category: 'School', label: 'Backpack', emoji: '🎒' },
  { id: 'sch-grad', category: 'School', label: 'Graduation Cap', emoji: '🎓' },
  { id: 'sch-ruler', category: 'School', label: 'Ruler', emoji: '📏' },
  { id: 'sch-clip', category: 'School', label: 'Paperclip', emoji: '📎' },
  { id: 'sch-pin', category: 'School', label: 'Pushpin', emoji: '📌' },

  // Educational Icons
  { id: 'edu-bulb', category: 'Educational Icons', label: 'Bright Idea', emoji: '💡' },
  { id: 'edu-globe', category: 'Educational Icons', label: 'World Globe', emoji: '🌍' },
  { id: 'edu-magnifier', category: 'Educational Icons', label: 'Research', emoji: '🔍' },
  { id: 'edu-microscope', category: 'Educational Icons', label: 'Science Lab', emoji: '🔬' },
  { id: 'edu-brain', category: 'Educational Icons', label: 'Critical Thinking', emoji: '🧠' },
  { id: 'edu-balance', category: 'Educational Icons', label: 'Compare Scale', emoji: '⚖️' },
  { id: 'edu-target', category: 'Educational Icons', label: 'Key Goal', emoji: '🎯' },
  { id: 'edu-trophy', category: 'Educational Icons', label: 'Achievement', emoji: '🏆' },

  // Animals
  { id: 'ani-cat', category: 'Animals', label: 'Cat', emoji: '🐱' },
  { id: 'ani-dog', category: 'Animals', label: 'Dog', emoji: '🐶' },
  { id: 'ani-owl', category: 'Animals', label: 'Wise Owl', emoji: '🦉' },
  { id: 'ani-fox', category: 'Animals', label: 'Fox', emoji: '🦊' },
  { id: 'ani-penguin', category: 'Animals', label: 'Penguin', emoji: '🐧' },
  { id: 'ani-butterfly', category: 'Animals', label: 'Butterfly', emoji: '🦋' },
  { id: 'ani-panda', category: 'Animals', label: 'Panda', emoji: '🐼' },
  { id: 'ani-dolphin', category: 'Animals', label: 'Dolphin', emoji: '🐬' },

  // Food
  { id: 'food-apple', category: 'Food', label: 'Red Apple', emoji: '🍎' },
  { id: 'food-cookie', category: 'Food', label: 'Gingerbread / Cookie', emoji: '🍪' },
  { id: 'food-pizza', category: 'Food', label: 'Pizza', emoji: '🍕' },
  { id: 'food-boba', category: 'Food', label: 'Bubble Tea', emoji: '🧋' },
  { id: 'food-cake', category: 'Food', label: 'Cupcake', emoji: '🧁' },
  { id: 'food-mango', category: 'Food', label: 'Tropical Mango', emoji: '🥭' },
  { id: 'food-coffee', category: 'Food', label: 'Hot Cocoa', emoji: '☕' },
  { id: 'food-salad', category: 'Food', label: 'Fresh Salad', emoji: '🥗' },

  // Nature
  { id: 'nat-sun', category: 'Nature', label: 'Sunshine', emoji: '☀️' },
  { id: 'nat-moon', category: 'Nature', label: 'Crescent Moon', emoji: '🌙' },
  { id: 'nat-leaf', category: 'Nature', label: 'Autumn Leaf', emoji: '🍁' },
  { id: 'nat-evergreen', category: 'Nature', label: 'Pine Tree', emoji: '🌲' },
  { id: 'nat-flower', category: 'Nature', label: 'Blossom', emoji: '🌸' },
  { id: 'nat-mountain', category: 'Nature', label: 'Mountain', emoji: '⛰️' },
  { id: 'nat-rainbow', category: 'Nature', label: 'Rainbow', emoji: '🌈' },
  { id: 'nat-wave', category: 'Nature', label: 'Ocean Wave', emoji: '🌊' },

  // Emotions
  { id: 'emo-smile', category: 'Emotions', label: 'Happy', emoji: '😊' },
  { id: 'emo-curious', category: 'Emotions', label: 'Thinking', emoji: '🤔' },
  { id: 'emo-cool', category: 'Emotions', label: 'Confident', emoji: '😎' },
  { id: 'emo-starry', category: 'Emotions', label: 'Inspired', emoji: '🤩' },
  { id: 'emo-party', category: 'Emotions', label: 'Celebration', emoji: '🥳' },
  { id: 'emo-clap', category: 'Emotions', label: 'Well Done', emoji: '👏' },
  { id: 'emo-thumb', category: 'Emotions', label: 'Agree', emoji: '👍' },
  { id: 'emo-heart', category: 'Emotions', label: 'Love It', emoji: '❤️' },

  // Decorations
  { id: 'dec-sparkles', category: 'Decorations', label: 'Sparkles', emoji: '✨' },
  { id: 'dec-ribbon', category: 'Decorations', label: 'Ribbon Bow', emoji: '🎀' },
  { id: 'dec-confetti', category: 'Decorations', label: 'Confetti', emoji: '🎉' },
  { id: 'dec-medal', category: 'Decorations', label: 'Gold Medal', emoji: '🏅' },
  { id: 'dec-crown', category: 'Decorations', label: 'Crown', emoji: '👑' },
  { id: 'dec-bookmark', category: 'Decorations', label: 'Bookmark', emoji: '🔖' },
  { id: 'dec-flag', category: 'Decorations', label: 'Banner Flag', emoji: '🚩' },
  { id: 'dec-gem', category: 'Decorations', label: 'Diamond', emoji: '💎' },

  // Numbers & Symbols
  { id: 'sym-1', category: 'Numbers & Symbols', label: 'Number 1', emoji: '1️⃣' },
  { id: 'sym-2', category: 'Numbers & Symbols', label: 'Number 2', emoji: '2️⃣' },
  { id: 'sym-3', category: 'Numbers & Symbols', label: 'Number 3', emoji: '3️⃣' },
  { id: 'sym-check', category: 'Numbers & Symbols', label: 'Checkmark', emoji: '✅' },
  { id: 'sym-cross', category: 'Numbers & Symbols', label: 'Difference Mark', emoji: '❌' },
  { id: 'sym-question', category: 'Numbers & Symbols', label: 'Question', emoji: '❓' },
  { id: 'sym-exclaim', category: 'Numbers & Symbols', label: 'Important', emoji: '❗' },
  { id: 'sym-plus', category: 'Numbers & Symbols', label: 'Plus', emoji: '➕' },
  { id: 'sym-arrow', category: 'Numbers & Symbols', label: 'Swap / Compare', emoji: '🔄' },

  // Cute Characters
  { id: 'chr-bear', category: 'Cute Characters', label: 'Teddy Bear', emoji: '🧸' },
  { id: 'chr-robot', category: 'Cute Characters', label: 'Study Bot', emoji: '🤖' },
  { id: 'chr-astronaut', category: 'Cute Characters', label: 'Explorer', emoji: '🧑‍🚀' },
  { id: 'chr-artist', category: 'Cute Characters', label: 'Creator', emoji: '🧑‍🎨' },
  { id: 'chr-unicorn', category: 'Cute Characters', label: 'Unicorn', emoji: '🦄' },
  { id: 'chr-bee', category: 'Cute Characters', label: 'Busy Bee', emoji: '🐝' },
  { id: 'chr-koala', category: 'Cute Characters', label: 'Koala', emoji: '🐨' },
  { id: 'chr-dragon', category: 'Cute Characters', label: 'Friendly Dragon', emoji: '🐲' },
];
