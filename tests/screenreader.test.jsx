// What a screen reader says, simulated with @guidepup/virtual-screen-reader (spec-based, runs in jsdom).
// It is not NVDA / Orca / VoiceOver, but it walks the same accessibility tree they read and catches
// missing names, wrong roles and silent state changes. Manual checklist: docs/accessibility.md.
import React from "react";
import { describe, it, expect, afterEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { virtual } from "@guidepup/virtual-screen-reader";
import * as C from "../src/js/index.js";

afterEach(async () => { await virtual.stop(); });

async function readAll(container) {
  await virtual.start({ container });
  const spoken = [];
  for (let i = 0; i < 40; i++) {
    const phrase = await virtual.lastSpokenPhrase();
    spoken.push(phrase);
    if (phrase === "end of document") break;
    await virtual.next();
  }
  return spoken;
}

describe("screen reader (virtual)", () => {
  it("Window + Sidebar + Toolbar: landmarks, names and current page are announced", async () => {
    const { container } = render(
      <C.Window title="vision" sidebar={<C.Sidebar sections={[{ title: "serveurs", items: [{ label: "vision", icon: "server", current: true, count: 4 }] }]} />}
        toolbar={<C.Toolbar label="Actions"><C.IconButton icon="play" label="Démarrer" /></C.Toolbar>}>contenu</C.Window>);
    const spoken = (await readAll(container)).join(" | ");
    expect(spoken).toContain("group, vision");
    expect(spoken).toMatch(/navigation, Navigation latérale/);
    expect(spoken).toContain("link, vision, 4 éléments, current page");  // was "vision4 éléments" before the fix
    expect(spoken).toMatch(/toolbar, Actions/);
    expect(spoken).toContain("button, Démarrer");
    expect(spoken).toContain("button, Fermer");
  });

  it("Tabs announce role, name and selection", async () => {
    const { container } = render(<C.Tabs label="Vues" tabs={[{ id: "a", label: "logs", content: "L" }, { id: "b", label: "réglages", content: "R" }]} />);
    const spoken = (await readAll(container)).join(" | ");
    expect(spoken).toMatch(/tablist, Vues/);
    expect(spoken).toMatch(/tab, logs.*selected/);
    expect(spoken).toMatch(/tabpanel, logs/);
  });

  it("Field errors are part of the field announcement", async () => {
    const { container } = render(<C.TextField label="Port" error="port déjà utilisé" />);
    await virtual.start({ container });
    await virtual.next();
    const phrases = [];
    for (let i = 0; i < 4; i++) { phrases.push(await virtual.lastSpokenPhrase()); await virtual.next(); }
    expect(phrases.join(" | ")).toMatch(/textbox, Port, \[err\] port déjà utilisé.*invalid/);
  });

  it("status messages are live (toast, alert)", async () => {
    const { container } = render(<><C.Alert tone="err" title="sentinel arrêté">Relance-le.</C.Alert><C.Toast>Conteneur redémarré.</C.Toast></>);
    const spoken = (await readAll(container)).join(" | ");
    expect(spoken).toMatch(/alert/);
    expect(spoken).toMatch(/status/);
    expect(spoken).toContain("[ok]");  // the tone is spoken, not only shown in colour
  });
});
