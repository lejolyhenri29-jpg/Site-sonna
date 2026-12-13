import { addDays } from '@/lib/dates';
import { INTERVALS, MASTERED_RECHECK_DAYS, countDue, createItem, dueItems, forecast, isMastered, reviewItem, shuffle } from '@/lib/srs';

const today = '2026-03-10';

describe('répétition espacée (Leitner)', () => {
  it('une nouvelle notion revient le lendemain, en boîte 1', () => {
    const item = createItem('argent-1', 'q1', today);
    expect(item).toMatchObject({ id: 'argent-1:q1', box: 1, due: '2026-03-11', lapses: 0, reviews: 0 });
  });

  it('chaque bonne réponse fait monter la notion et allonge l’intervalle', () => {
    let item = createItem('l', 'c', today);
    let day = item.due;
    const seen: number[] = [];
    for (let i = 0; i < 5; i++) {
      item = reviewItem(item, true, day);
      seen.push(item.box);
      expect(item.due).toBe(addDays(day, INTERVALS[item.box - 1]));
      day = item.due;
    }
    expect(seen).toEqual([2, 3, 4, 5, 6]);
    expect(isMastered(item)).toBe(false);
  });

  it('une bonne réponse en boîte 6 rend la notion maîtrisée', () => {
    const item = { ...createItem('l', 'c', today), box: 6 };
    const next = reviewItem(item, true, today);
    expect(isMastered(next)).toBe(true);
    expect(next.due).toBe(addDays(today, MASTERED_RECHECK_DAYS));
  });

  it('une erreur renvoie en boîte 1 et compte un oubli', () => {
    const item = { ...createItem('l', 'c', today), box: 4 };
    const next = reviewItem(item, false, today);
    expect(next).toMatchObject({ box: 1, due: '2026-03-11', lapses: 1, reviews: 1, lastReviewed: today });
  });

  it('les notions dues sont triées (plus en retard, puis plus fragiles) et limitées', () => {
    const items = [
      { ...createItem('a', '1', today), due: '2026-03-10', box: 3 },
      { ...createItem('a', '2', today), due: '2026-03-05', box: 2 },
      { ...createItem('a', '3', today), due: '2026-03-10', box: 1 },
      { ...createItem('a', '4', today), due: '2026-03-20', box: 1 },
    ];
    expect(dueItems(items, today).map((i) => i.cardId)).toEqual(['2', '3', '1']);
    expect(dueItems(items, today, 2)).toHaveLength(2);
    expect(countDue(items, today)).toBe(3);
  });

  it('les prévisions regroupent les notions par jour', () => {
    const items = [
      { ...createItem('a', '1', today), due: '2026-03-01' },
      { ...createItem('a', '2', today), due: '2026-03-12' },
      { ...createItem('a', '3', today), due: '2026-04-30' },
    ];
    const f = forecast(items, today, 7);
    expect(f[0]).toEqual({ day: today, count: 1 });
    expect(f[2]).toEqual({ day: '2026-03-12', count: 1 });
    expect(f.reduce((s, d) => s + d.count, 0)).toBe(2);
  });

  it('le mélange garde tous les éléments', () => {
    const list = [1, 2, 3, 4, 5];
    let seed = 1;
    const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    expect(shuffle(list, random).sort()).toEqual(list);
  });
});
