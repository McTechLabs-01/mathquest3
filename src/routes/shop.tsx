import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { ITEMS } from "@/game/data";
import { heroStats, update, useSave } from "@/game/store";
import { sfx } from "@/game/audio";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Item Shop — MathQuest 3" },
      { name: "description", content: "Spend gold on weapons, shields, wizard hats and companion pets." },
      { property: "og:title", content: "Item Shop — MathQuest 3" },
      { property: "og:description", content: "Gear up your hero with gold earned from math." },
    ],
  }),
  component: Shop,
});

function Shop() {
  const s = useSave();
  const st = heroStats(s);
  const buy = (id: string, price: number) => {
    if (s.gold < price) { sfx.wrong(); toast.error("Not enough gold!"); return; }
    sfx.coin(); update((x) => ({ gold: x.gold - price, owned: [...x.owned, id] })); toast.success("Purchased!");
  };
  const equip = (id: string, slot: string) => { sfx.click(); update((x) => ({ equipped: { ...x.equipped, [slot]: x.equipped[slot as "pet"] === id ? undefined : id } })); };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end gap-3">
        <h1 className="mr-auto text-3xl sm:text-4xl">Item Shop</h1>
        <p className="text-sm text-muted-foreground">ATK {st.atk} · DEF {st.def} · HP {st.maxHp} · Crit {Math.round(st.crit * 100)}% · Gold +{Math.round(st.goldBonus * 100)}%</p>
      </div>
      {(["weapon", "shield", "hat", "pet"] as const).map((slot) => (
        <section key={slot}>
          <h2 className="mb-2 text-2xl capitalize">{slot === "pet" ? "Companion pets" : slot + "s"}</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {ITEMS.filter((i) => i.slot === slot).map((i) => {
              const owned = s.owned.includes(i.id), on = s.equipped[slot] === i.id;
              return (
                <div key={i.id} className={`flex items-center gap-3 rounded-2xl border-2 bg-card p-4 ${on ? "border-primary shadow-glow" : "border-border"}`}>
                  <div className="text-4xl">{i.icon}</div>
                  <div className="flex-1"><div className="font-display text-lg">{i.name}</div><div className="text-xs text-muted-foreground">{i.desc}</div></div>
                  {owned
                    ? <button onClick={() => equip(i.id, slot)} className={`rounded-xl px-3 py-2 text-sm font-bold ${on ? "bg-primary text-primary-foreground" : "bg-muted"}`}>{on ? "Equipped" : "Equip"}</button>
                    : <button onClick={() => buy(i.id, i.price)} className="rounded-xl bg-gold px-3 py-2 font-display text-primary-foreground">🪙 {i.price}</button>}
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
