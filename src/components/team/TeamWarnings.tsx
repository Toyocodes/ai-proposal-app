import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import type { Team } from "@/types/team";

/** What an admin has to sort out. Each one stays until it is. */
export function TeamWarnings({ team: { people, hasManager }, onManage }: { team: Team; onManage: (id: string) => void }) {
  const invited = people.find(({ role, status }) => role === "manager" && status === "invited");
  return (
    <>
      {!hasManager && (
        <Alert tone="warn">
          {invited
            ? `Proposals can't be approved until ${invited.name} sets their password, or you add another manager.`
            : "Proposals can't be approved until you add a manager."}
        </Alert>
      )}
      {people
        .filter(({ needsNewOwner }) => needsNewOwner)
        .map(({ id, name, openProposals: { length } }) => (
          <Alert key={id} tone="warn">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span>
                {name} can&apos;t work on proposals any more. {length === 1 ? "1 open proposal needs" : `${length} open proposals need`} a
                new owner.
              </span>
              <Button size="small" onClick={() => onManage(id)}>
                Choose a new owner
              </Button>
            </div>
          </Alert>
        ))}
    </>
  );
}
