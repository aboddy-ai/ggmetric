import assert from "node:assert/strict";
import { test } from "node:test";
import { isConnectionDrop, isReadQuery } from "./db";

test("only reads are retried", () => {
  assert.equal(isReadQuery("SELECT * FROM games"), true);
  assert.equal(isReadQuery("  with x as (select 1) select * from x"), true);
  assert.equal(isReadQuery("INSERT INTO store_clicks VALUES (1)"), false);
  assert.equal(isReadQuery("WITH moved AS (UPDATE games SET x = 1 RETURNING id) SELECT * FROM moved"), false);
  assert.equal(isReadQuery("CREATE TABLE IF NOT EXISTS t (id int)"), false);
});

test("dropped connections are recognized", () => {
  assert.equal(isConnectionDrop(new Error("Connection closed.")), true);
  assert.equal(isConnectionDrop(new Error("Connection terminated unexpectedly")), true);
  assert.equal(isConnectionDrop(new Error('relation "x" does not exist')), false);
});
