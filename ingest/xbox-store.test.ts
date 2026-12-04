import assert from "node:assert/strict";
import { test } from "node:test";
import { catalogProducts, pickStandardProduct } from "./xbox-store";

const forza = catalogProducts({
  Results: [
    { Products: [{ ProductId: "VOUCH", Type: "UnmanagedConsumable", Title: "Forza Horizon 6 Car Voucher 4" }] },
    { Products: [{ ProductId: "PREM", Type: "Game", Title: "Forza Horizon 6 Premium Edition" }] },
    { Products: [{ ProductId: "BASE", Type: "Game", Title: "Forza Horizon 6" }] },
    { Products: [{ ProductId: "STD", Type: "Game", Title: "Forza Horizon 6 Standard Edition" }] },
    { Products: [{ ProductId: "UPG", Type: "Game", Title: "Forza Horizon 6 Premium Upgrade" }] },
  ],
});

test("Standard Edition wins over the bare product", () => {
  assert.equal(pickStandardProduct("Forza Horizon 6", forza), "STD");
});

test("falls back to the exact title, never an upgraded edition", () => {
  const noStd = forza.filter((p) => p.ProductId !== "STD");
  assert.equal(pickStandardProduct("Forza Horizon 6", noStd), "BASE");
  assert.equal(pickStandardProduct("Forza Horizon 6", noStd.filter((p) => p.ProductId !== "BASE")), null);
});

test("a sequel or different game is not a match", () => {
  assert.equal(pickStandardProduct("Forza Horizon 5", forza), null);
  assert.equal(
    pickStandardProduct("Fable", [{ ProductId: "A", Type: "Game", Title: "Fable Anniversary" }, { ProductId: "B", Type: "Game", Title: "Fable™" }]),
    "B",
  );
});
