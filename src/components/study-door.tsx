import { flights } from "@/data/reading-flights";
import { rhymeSchemes } from "@/data/rhyme-schemes";
import { famousPoems } from "@/data/famous-poems";
import { poemOfTheDay } from "@/lib/study";
import { useStudyStore, type StudyTab } from "@/stores/study-store";

const doors: Array<{ tab: StudyTab; name: string; line: string }> = [
  { tab: "poems", name: "Close readings", line: `${famousPoems.length} famous poems, explained` },
  { tab: "schemes", name: "Rhyme school", line: `${rhymeSchemes.length} forms and why they work` },
  { tab: "flights", name: "Tasting flights", line: `${flights.length} sets of five, poured in order` },
  { tab: "ear", name: "Train your ear", line: "Spot the scheme, keep a streak" },
];

// The study, printed as the house menu: tonight's poem, then what else is on
export const StudyDoor = () => {
  const { show, openPoem } = useStudyStore();
  const poem = poemOfTheDay(Math.floor(Date.now() / 86_400_000));
  return (
    <section aria-labelledby="study-heading" className="mx-auto mb-8 max-w-[34rem] px-4 sm:px-0">
      <div className="paper menu-card relative px-6 pb-7 pt-8 text-stone-900 sm:px-10">
        <h2 id="study-heading" className="text-center font-deco text-3xl text-[hsl(158_55%_14%)] sm:text-4xl">
          The Study
        </h2>
        <div className="menu-rule mx-auto my-4" aria-hidden="true" />
        <button type="button" onClick={() => openPoem(poem.id)} className="group block w-full rounded px-2 py-2 text-center transition hover:bg-stone-900/5">
          <span className="block font-body text-sm italic text-[hsl(350_55%_28%)]">Tonight's pour</span>
          <span className="mt-1 block font-display text-xl font-semibold leading-snug">{poem.title}</span>
          <span className="block font-body text-sm text-stone-700">{poem.poet}</span>
          <span className="mt-2 block whitespace-pre-line font-body text-base italic leading-relaxed text-stone-800">
            {poem.text.split("\n").filter((l) => l.trim()).slice(0, 2).join("\n")}
          </span>
        </button>
        <div className="menu-rule mx-auto mb-2 mt-4" aria-hidden="true" />
        <ul>
          {doors.map((d) => (
            <li key={d.tab}>
              <button type="button" onClick={() => show(d.tab)} className="flex w-full flex-col rounded px-2 py-2 text-left transition hover:bg-stone-900/5 sm:flex-row sm:items-baseline sm:gap-2">
                <span className="shrink-0 font-display text-lg font-semibold">{d.name}</span>
                <span className="hidden flex-1 border-b border-dotted border-stone-500 sm:block" aria-hidden="true" />
                <span className="shrink-0 font-body text-sm text-stone-700">{d.line}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};
