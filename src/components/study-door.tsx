import { GraduationCap } from "lucide-react";
import { flights } from "@/data/reading-flights";
import { rhymeSchemes } from "@/data/rhyme-schemes";
import { famousPoems } from "@/data/famous-poems";
import { poemOfTheDay } from "@/lib/study";
import { useStudyStore, type StudyTab } from "@/stores/study-store";

const doors: Array<{ tab: StudyTab; name: string; line: string }> = [
  { tab: "poems", name: "Close readings", line: `${famousPoems.length} famous poems, explained` },
  { tab: "schemes", name: "Rhyme school", line: `${rhymeSchemes.length} forms and why they work` },
  { tab: "flights", name: "Tasting flights", line: `${flights.length} sets of five, in order` },
  { tab: "ear", name: "Train your ear", line: "Spot the scheme, keep a streak" },
];

// On the shelf: tonight's poem, and the way into the study
export const StudyDoor = () => {
  const { show, openPoem } = useStudyStore();
  const poem = poemOfTheDay(Math.floor(Date.now() / 86_400_000));
  return (
    <section aria-labelledby="study-heading" className="mx-4 mb-6 rounded-md border border-amber-300/20 bg-black/35 p-4 sm:mx-8 sm:p-5">
      <h2 id="study-heading" className="flex items-center gap-2 font-display text-lg text-amber-100">
        <GraduationCap size={17} className="text-amber-400" aria-hidden="true" /> The study
      </h2>
      <button type="button" onClick={() => openPoem(poem.id)} className="mt-3 block w-full rounded-md border border-amber-300/25 bg-amber-300/[0.05] p-4 text-left transition hover:bg-amber-300/10">
        <span className="block text-xs text-amber-300/90">Tonight's pour</span>
        <span className="mt-1 block font-display text-lg leading-snug text-amber-50">{poem.title}</span>
        <span className="block text-xs italic text-amber-100/55">{poem.poet}</span>
        <span className="mt-2 block whitespace-pre-line font-body text-sm italic leading-relaxed text-amber-50/80">
          {poem.text.split("\n").filter((l) => l.trim()).slice(0, 2).join("\n")}
        </span>
      </button>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {doors.map((d) => (
          <button key={d.tab} type="button" onClick={() => show(d.tab)} className="flex flex-col items-start rounded-md border border-amber-100/10 bg-white/[0.03] px-3 py-2.5 text-left transition hover:border-amber-300/40">
            <span className="block text-sm font-semibold text-amber-50">{d.name}</span>
            <span className="mt-0.5 block text-[11px] leading-snug text-amber-100/55">{d.line}</span>
          </button>
        ))}
      </div>
    </section>
  );
};
