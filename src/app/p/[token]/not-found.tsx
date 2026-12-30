import { ClientMessage } from "@/components/client-view/ClientMessage";

/** For a wrong link, or one that stopped working because the proposal is being changed. */
export default function LinkNotWorking() {
  return (
    <ClientMessage title="This link isn't working">
      The proposal may have been updated since you received it. Please ask your contact at Koya Talent for a new link.
    </ClientMessage>
  );
}
