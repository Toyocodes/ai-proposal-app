import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TextAreaField, TextField } from "@/components/ui/Field";
import { StatusPill } from "@/components/ui/StatusPill";

/** Temporary (Phase 1): the shared pieces in one place, for comparing with the mockup. */
export function ComponentSamples() {
  return (
    <Card title="Shared components" description="Switch between Light and Dark to compare with the mockup.">
      <div className="flex flex-wrap gap-2">
        <StatusPill tone="warn">Needs 2 details</StatusPill>
        <StatusPill tone="info" icon="clock">
          With manager
        </StatusPill>
        <StatusPill tone="ok" icon="check">
          Approved
        </StatusPill>
        <StatusPill tone="bad">Email failed</StatusPill>
        <StatusPill tone="neutral">Sent</StatusPill>
      </div>
      <div className="flex flex-wrap gap-3">
        <Button trailingIcon="arrowRight">Generate proposal</Button>
        <Button variant="lime" icon="plus">
          New proposal
        </Button>
        <Button variant="subtle" size="small" icon="pencil">
          Edit
        </Button>
        <Button variant="danger" icon="refresh">
          Try again
        </Button>
        <Button variant="dangerOutline">Reject with comment</Button>
        <Button disabled>Disabled</Button>
      </div>
      <TextField id="sample-input" label="Client name" required placeholder="e.g. Amara Okafor" />
      <TextAreaField id="sample-area" label="Project scope" rows={3} hint="Plain notes are fine." />
      <Alert tone="bad">The email didn&apos;t go out, so the client has nothing yet.</Alert>
      <div className="flex flex-col gap-3 rounded-[20px] bg-panel p-6 text-bright-ink">
        <h3 className="font-heading text-2xl leading-[1.1] font-bold">Ready to send</h3>
        <p className="text-[15px] text-bright-muted">Action panels use this bright style.</p>
        <Button variant="bright" size="large" icon="send">
          Send to client
        </Button>
      </div>
    </Card>
  );
}
