/**
 * How the final grade and the track record are worked out, change by change. Newest first. Flop Risk weight
 * changes live in the weight_versions table (Weight Changelog); this list is for grading and record rules.
 */
export type GradingChange = {
  date: string;
  title: string;
  changes: string[];
};

export const GRADING_CHANGELOG: GradingChange[] = [
  {
    date: "2026-12-23",
    title: "60-Day Final Grade and a Call That Locks at Launch",
    changes: [
      "Games get their final grade 60 days after release instead of 90. Sixty days is enough for reviews, player counts and early sales to settle. Games that were already past day 90 keep their grade; games between day 60 and 90 are graded at the next update.",
      "Player retention compares players at 30 days and at the final grade (day 60) with the launch peak. Games graded at 90 days keep their 30 and 90-day numbers.",
      "Our call now follows the score until launch day. Before launch it's one number that moves with confirmed news. On launch day it locks, and that launch-day number is what the game is graded against. Earlier, the call locked 90 days before release.",
      "After launch our call doesn't change. The early read tracks critics, players and what happens to the studio until the final grade.",
      "Signal scores are now shown on the same 0–100 scale as Flop Risk.",
    ],
  },
  {
    date: "2026-12-22",
    title: "Grading Rules Update",
    changes: [
      "Player retention now weighs launch size too. The share of the launch peak a game keeps at 30 and 90 days is averaged with how big that launch was against the studio's earlier Steam launches. Keeping half of a small launch no longer scores like a hit. Prompted by Marathon, which kept about half of a 77K launch from a studio whose last Steam launch peaked near 317K.",
      "A Hit needs the studio aftermath. When that part (a fifth of the grade) is still unknown, the grade is held at Solid instead of letting the other parts fill its share.",
      "Final grades already made with the old retention rule are regraded under the new one. Every change gets a row in the Corrections Log, and the old grade stays in the score history.",
      "Grade Day, Called It and Biggest Flop only feature games we called before release and graded on their 90-day run. Back-catalog games graded for studio history no longer show up there.",
      "The homepage track record now shows calls made before launch separately from hindsight grades scored from case files after release.",
      "Awards are now Best Game and Worst Game: the highest and lowest final scores graded in each quarter and year. A quarter counts games whose 90-day final grade landed in it; a year counts games released that year and graded by December 31. The old rule needed release and grade in the same quarter, which a 90-day grade almost never allows. Games we only scored after launch can win and are marked Hindsight.",
    ],
  },
  {
    date: "2026-12-03",
    title: "Shorter Grading Window",
    changes: [
      "Games are graded 90 days after release instead of 180, so outcomes are called while people still care.",
    ],
  },
];
