/**
 * Shirt number persistence through the Lineups API.
 *
 * Shirts change between matches and both goalkeepers can wear 1, so the number
 * lives on each lineup stint. These tests cover create, read, update, clearing,
 * partial updates that must not wipe the number, and substitutions.
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';
import { app } from '../../src/app';
import { AuthTestHelper, TestUser } from './auth-helpers';

describe('Lineups API: shirt number', () => {
  let prisma: PrismaClient;
  let authHelper: AuthTestHelper;
  let user: TestUser;
  let matchId: string;
  let teamId: string;
  let opponentId: string;
  let seasonId: string;
  const playerIds: string[] = [];

  const auth = () => ({ Authorization: `Bearer ${user.accessToken}` });

  beforeAll(async () => {
    prisma = new PrismaClient({
      datasources: { db: { url: process.env.TEST_DATABASE_URL || process.env.DATABASE_URL } }
    });
    await prisma.$connect();
    authHelper = new AuthTestHelper(app);
    user = await authHelper.createTestUser('USER');

    // Every fixture is owned by the acting user so ownership checks pass.
    const team = await prisma.team.create({ data: { name: `Shirts FC ${Date.now()}`, created_by_user_id: user.id } });
    const opponent = await prisma.team.create({
      data: { name: `Opponents ${Date.now()}`, is_opponent: true, created_by_user_id: user.id }
    });
    teamId = team.id;
    opponentId = opponent.id;

    const season = await prisma.seasons.create({
      data: {
        label: `Shirt season ${Date.now()}`,
        start_date: new Date('2026-09-01'),
        end_date: new Date('2027-06-30'),
        created_by_user_id: user.id
      }
    });
    seasonId = season.season_id;

    for (const name of ['Keeper One', 'Keeper Two', 'Striker']) {
      const player = await prisma.player.create({ data: { name, created_by_user_id: user.id } });
      playerIds.push(player.id);
      await prisma.player_teams.create({
        data: {
          player_id: player.id,
          team_id: teamId,
          start_date: new Date('2026-09-01'),
          created_by_user_id: user.id
        }
      });
    }

    const match = await prisma.match.create({
      data: {
        season_id: seasonId,
        kickoff_ts: new Date('2026-12-06T10:00:00Z'),
        home_team_id: teamId,
        away_team_id: opponentId,
        created_by_user_id: user.id
      }
    });
    matchId = match.match_id;
  });

  afterAll(async () => {
    try {
      await prisma.event.deleteMany({ where: { match_id: matchId } });
      await prisma.lineup.deleteMany({ where: { match_id: matchId } });
      await prisma.match.deleteMany({ where: { match_id: matchId } });
      await prisma.player_teams.deleteMany({ where: { player_id: { in: playerIds } } });
      await prisma.player.deleteMany({ where: { id: { in: playerIds } } });
      await prisma.seasons.deleteMany({ where: { season_id: seasonId } });
      await prisma.team.deleteMany({ where: { id: { in: [teamId, opponentId] } } });
      await prisma.user.deleteMany({ where: { id: user.id } });
    } finally {
      await prisma.$disconnect();
    }
  });

  it('stores a shirt number on create and returns it on read', async () => {
    const created = await request(app)
      .post('/api/v1/lineups')
      .set(auth())
      .send({ matchId, playerId: playerIds[0], startMinute: 0, position: 'GK', shirtNumber: 1 })
      .expect(201);

    expect(created.body.shirtNumber).toBe(1);

    const fetched = await request(app).get(`/api/v1/lineups/${created.body.id}`).set(auth()).expect(200);
    expect(fetched.body.shirtNumber).toBe(1);
  });

  it('changes and clears a shirt number on update', async () => {
    const created = await request(app)
      .post('/api/v1/lineups')
      .set(auth())
      .send({ matchId, playerId: playerIds[2], startMinute: 0, position: 'ST', shirtNumber: 9 })
      .expect(201);

    const changed = await request(app)
      .put(`/api/v1/lineups/${created.body.id}`)
      .set(auth())
      .send({ shirtNumber: 8 })
      .expect(200);
    expect(changed.body.shirtNumber).toBe(8);

    const cleared = await request(app)
      .put(`/api/v1/lineups/${created.body.id}`)
      .set(auth())
      .send({ shirtNumber: null })
      .expect(200);
    expect(cleared.body.shirtNumber).toBeUndefined();

    const row = await prisma.lineup.findUnique({ where: { id: created.body.id } });
    expect(row?.shirt_number).toBeNull();
  });

  it('keeps the shirt number when a by-key update omits it', async () => {
    await request(app)
      .put(`/api/v1/lineups/by-key/${matchId}/${playerIds[0]}/0`)
      .set(auth())
      .send({ endMinute: 25, position: 'GK' })
      .expect(200);

    const row = await prisma.lineup.findFirst({
      where: { match_id: matchId, player_id: playerIds[0], start_min: 0 }
    });
    expect(row?.end_min).toBe(25);
    expect(row?.shirt_number).toBe(1);
  });

  it('gives a substitute an explicit shirt number', async () => {
    const response = await request(app)
      .post(`/api/v1/lineups/match/${matchId}/substitute`)
      .set(auth())
      .send({ playerOffId: playerIds[2], playerOnId: playerIds[1], position: 'GK', currentTime: 10, shirtNumber: 1 })
      .expect(201);

    expect(response.body.playerOn.shirtNumber).toBe(1);
  });

  it("reuses the incoming player's earlier shirt number when none is given", async () => {
    // Striker's first stint had its number cleared; give Striker an earlier stint wearing 11,
    // then bring Striker back on at 30 without naming a number.
    await prisma.lineup.create({
      data: {
        match_id: matchId,
        player_id: playerIds[2],
        start_min: 5,
        end_min: 8,
        position: 'ST',
        shirt_number: 11,
        created_by_user_id: user.id
      }
    });

    const response = await request(app)
      .post(`/api/v1/lineups/match/${matchId}/substitute`)
      .set(auth())
      .send({ playerOffId: playerIds[1], playerOnId: playerIds[2], position: 'ST', currentTime: 30 })
      .expect(201);

    expect(response.body.playerOn.shirtNumber).toBe(11);
  });

  it('rejects an out-of-range shirt number on substitution', async () => {
    await request(app)
      .post(`/api/v1/lineups/match/${matchId}/substitute`)
      .set(auth())
      .send({ playerOffId: playerIds[2], playerOnId: playerIds[1], position: 'GK', currentTime: 40, shirtNumber: 100 })
      .expect(400);
  });
});
