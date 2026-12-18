// Reading-level bands per course, defined as a primary-school and secondary teacher would:
// es word count per text (Basque is ~20% shorter, English ~ equal), maximum average words per sentence,
// and the questions per text. Used by check-readability.test.mjs and by the writing briefs.
export const LEVELS = {
  "1": { age: "6-7", words: [20, 60], sent: 9 },
  "2": { age: "7-8", words: [40, 140], sent: 11 },
  "3": { age: "8-9", words: [70, 170], sent: 13 },
  "4": { age: "9-10", words: [90, 190], sent: 15 },
  "5": { age: "10-11", words: [110, 210], sent: 16 },
  "6": { age: "11-12", words: [130, 240], sent: 18 },
  e1: { age: "12-13", words: [150, 270], sent: 19 },
  e2: { age: "13-14", words: [170, 300], sent: 20 },
  e3: { age: "14-15", words: [190, 330], sent: 21 },
  e4: { age: "15-16", words: [210, 360], sent: 22 },
  b1: { age: "16-17", words: [230, 450], sent: 24 },
  b2: { age: "17-18", words: [250, 500], sent: 25 },
};
