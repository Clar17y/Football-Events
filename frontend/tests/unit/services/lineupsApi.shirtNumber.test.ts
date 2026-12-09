/**
 * Shirt numbers on local-first lineup writes.
 */
import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../../../src/db/indexedDB';
import { lineupsApi } from '../../../src/services/api/lineupsApi';

describe('lineupsApi shirt numbers (local-first)', () => {
  beforeEach(async () => {
    await db.lineup.clear();
  });

  it('stores a shirt number on create and clears it with null on update', async () => {
    const created = await lineupsApi.create({
      matchId: 'match-1',
      playerId: 'keeper',
      startMinute: 0,
      position: 'GK',
      shirtNumber: 1,
    });
    expect(created.shirtNumber).toBe(1);

    const changed = await lineupsApi.update(created.id, { shirtNumber: 13 });
    expect(changed.shirtNumber).toBe(13);

    const cleared = await lineupsApi.update(created.id, { shirtNumber: null });
    expect(cleared.shirtNumber).toBeUndefined();
    expect((await db.lineup.get(created.id))?.shirtNumber).toBeNull();
  });

  it('keeps an explicit clear when updateByKey creates the local record', async () => {
    const result = await lineupsApi.updateByKey('match-1', 'not-cached', 0, { position: 'CM', shirtNumber: null });
    expect(result.shirtNumber).toBeUndefined();
    expect((await db.lineup.get(result.id))?.shirtNumber).toBeNull();
  });

  it("reuses the incoming player's earlier shirt number on substitution", async () => {
    await lineupsApi.create({ matchId: 'match-1', playerId: 'striker', startMinute: 0, endMinute: 10, position: 'ST', shirtNumber: 9 });
    await lineupsApi.create({ matchId: 'match-1', playerId: 'winger', startMinute: 0, position: 'LW', shirtNumber: 7 });

    const result = await lineupsApi.makeSubstitution('match-1', {
      playerOffId: 'winger',
      playerOnId: 'striker',
      position: 'ST',
      currentTime: 20,
    });

    expect(result.playerOn.shirtNumber).toBe(9);
  });

  it('uses an explicit shirt number on substitution', async () => {
    await lineupsApi.create({ matchId: 'match-1', playerId: 'keeper-a', startMinute: 0, position: 'GK', shirtNumber: 1 });

    const result = await lineupsApi.makeSubstitution('match-1', {
      playerOffId: 'keeper-a',
      playerOnId: 'keeper-b',
      position: 'GK',
      currentTime: 25,
      shirtNumber: 1,
    });

    expect(result.playerOn.shirtNumber).toBe(1);
  });
});
