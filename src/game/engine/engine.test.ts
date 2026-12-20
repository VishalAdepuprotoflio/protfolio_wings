import { beforeEach, describe, expect, it } from "vitest";
import { dist, findPath, node, projectToGraph } from "./nav";
import { MISSIONS, XP_CLEAN_BONUS, XP_PER_MISSION } from "./missions";
import { restore } from "./progress";
import { runtime, useGame } from "./store";
import { tick } from "./tick";

const run = (seconds: number) => {
  for (let t = 0; t < seconds; t += 1 / 60) tick(1 / 60);
};
const g = () => useGame.getState();

beforeEach(() => {
  g().hydrate(null);
  g().sceneReady();
  g().begin();
});

describe("squad", () => {
  it("selects a unit", () => {
    g().selectUnit("sentinel");
    expect(g().selectedUnit).toBe("sentinel");
  });

  it("moves a unit along the routes instead of teleporting", () => {
    const start = { ...runtime.units.builder.pos };
    const dest = g().moveUnit("builder", node("development"));
    expect(dest).not.toBeNull();
    expect(g().unitStatus.builder).toBe("moving");
    tick(1 / 60);
    const moved = dist(start, runtime.units.builder.pos);
    expect(moved).toBeGreaterThan(0);
    expect(moved).toBeLessThan(1);
    expect(projectToGraph(runtime.units.builder.pos).d).toBeLessThan(0.01);
    run(12);
    expect(dist(runtime.units.builder.pos, node("development"))).toBeLessThan(0.01);
    expect(g().unitStatus.builder).toBe("on-site");
  });

  it("snaps an order on blocked terrain to the nearest route", () => {
    const path = findPath(runtime.units.analyst.pos, { x: 40, z: 40 });
    const end = path[path.length - 1]!;
    expect(projectToGraph(end).d).toBeLessThan(0.01);
  });

  it("does not move while paused", () => {
    g().togglePause();
    expect(g().moveUnit("builder", node("development"))).toBeNull();
    g().togglePause();
    g().moveUnit("builder", node("development"));
    g().togglePause();
    const p = { ...runtime.units.builder.pos };
    run(1);
    expect(runtime.units.builder.pos).toEqual(p);
  });
});

describe("missions", () => {
  it("assigns an objective only to a compatible unit", () => {
    expect(g().deploy("sentinel", "build")).toBe(false);
    expect(g().deploy("builder", "build")).toBe(true);
    expect(g().unitAssigned.builder).toBe("build");
    run(12);
    expect(g().missions.build).toBe("ready");
    expect(g().openMission("build")).toBe(true);
    expect(g().missions.build).toBe("active");
  });

  it("completes an objective once, unlocks the project and awards XP once", () => {
    g().deploy("builder", "build");
    run(12);
    g().openMission("build");
    expect(g().completeMission("build", 0)).toBe(true);
    expect(g().unlocked).toContain(MISSIONS.build.unlocks);
    expect(g().xp).toBe(XP_PER_MISSION + XP_CLEAN_BONUS);
    expect(g().completeMission("build", 0)).toBe(false);
    expect(g().xp).toBe(XP_PER_MISSION + XP_CLEAN_BONUS);
  });

  it("keeps Contact Extraction locked until two missions are complete", () => {
    expect(g().missions.contact).toBe("locked");
    expect(g().deploy("builder", "contact")).toBe(false);
    g().missions.build === "available" && useGame.setState({ missions: { ...g().missions, build: "ready", secure: "ready" } });
    g().completeMission("build", 1);
    g().closeDebrief();
    expect(g().missions.contact).toBe("locked");
    g().completeMission("secure", 1);
    expect(g().missions.contact).toBe("available");
    expect(g().xp).toBe(XP_PER_MISSION * 2);
  });

  it("completes the archives when the Archivist has visited all three vaults", () => {
    for (const v of ["vault-a", "vault-b", "vault-c"] as const) {
      g().moveUnit("archivist", node(v));
      run(20);
      if (g().debrief) break;
    }
    expect(g().vaults).toHaveLength(3);
    expect(g().missions.archives).toBe("complete");
  });
});

describe("progress", () => {
  it("saves and restores", () => {
    useGame.setState({ missions: { ...g().missions, build: "ready" } });
    g().completeMission("build", 0);
    const json = JSON.stringify(g().snapshot());
    const save = restore(json);
    expect(save).not.toBeNull();
    g().hydrate(save);
    expect(g().xp).toBe(XP_PER_MISSION + XP_CLEAN_BONUS);
    expect(g().missions.build).toBe("complete");
    expect(g().unlocked).toContain("project-001");
  });

  it("rejects malformed saves", () => {
    expect(restore("{nope")).toBeNull();
    expect(restore({ v: 1, xp: -5 })).toBeNull();
    expect(restore(null)).toBeNull();
  });
});
