import { firstName, listNames } from "@/lib/format/names";
import type { Notice } from "@/types/review";

/** Whether everyone was told, and one plain sentence saying who was and who wasn't. */
export function describeNotices(notices: Notice[], role: "manager" | "salesperson") {
  const names = (state: Notice["state"]) => notices.filter((notice) => notice.state === state).map(({ name }) => firstName(name));
  const [sent, failed, unknown, sending] = [names("sent"), names("failed"), names("unknown"), names("sending")];
  const were = (people: string[]) => `${listNames(people)} ${people.length === 1 ? "was" : "were"}`;

  const sentence = [
    sent.length > 0 && `${were(sent)} emailed.`,
    failed.length > 0 && `${were(failed)}n't emailed.`,
    unknown.length > 0 && `We can't confirm that ${were(unknown)} emailed.`,
    sending.length > 0 && `Emailing ${listNames(sending)} now.`,
    notices.length === 0 && `The ${role} wasn't emailed.`,
  ].filter(Boolean);
  return {
    allTold: notices.length > 0 && failed.length + unknown.length === 0,
    sentence: sentence.join(" "),
    detail: notices.flatMap(({ name, detail, state }) => (state !== "sent" && detail ? [`${name}: ${detail}`] : [])).join("\n"),
  };
}
