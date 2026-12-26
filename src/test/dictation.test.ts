import { describe, expect, it } from "vitest";
import { addSpeech } from "@/lib/dictation";

describe("speaking a poem", () => {
  it("gives every breath its own line", () => {
    expect(addSpeech(addSpeech("", "the city never sleeps"), " it only dims its eyes ")).toBe("The city never sleeps\nIt only dims its eyes");
  });
  it("breaks where it's told to", () => {
    expect(addSpeech("One", "two new line three")).toBe("One\nTwo\nThree");
    expect(addSpeech("One", "new stanza two")).toBe("One\n\nTwo");
    expect(addSpeech("", "new stanza one")).toBe("One");
  });
  it("takes back the last line", () => {
    expect(addSpeech("One\nTwo", "scratch that")).toBe("One");
    expect(addSpeech("One\n", "scratch that")).toBe("");
    expect(addSpeech("", "scratch that")).toBe("");
  });
  it("hears punctuation without eating real words", () => {
    expect(addSpeech("", "slow comma then fast period")).toBe("Slow, then fast.");
    expect(addSpeech("", "a period of rain")).toBe("A period of rain");
    expect(addSpeech("Who goes there", "question mark")).toBe("Who goes there?");
  });
});
