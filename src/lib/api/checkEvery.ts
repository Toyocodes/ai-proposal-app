import { ApiError } from "./apiFetch";

type Polled<Data> = { state: { data: Data | undefined; error: Error | null } };

/** Worth asking again: the connection or the server failed, rather than "you're not allowed". */
const isTemporary = (error: Error) => error instanceof ApiError && (error.status === 0 || error.status >= 500);

/**
 * For TanStack Query's refetchInterval: asks the server again while `isLive` says something can still
 * change without this person, or until a failed check recovers. TanStack pauses it in hidden tabs.
 */
export function checkEvery<Data>(seconds: number, isLive: (data: Data) => boolean) {
  return ({ state: { data, error } }: Polled<Data>): number | false => {
    const goOn = error ? isTemporary(error) : data !== undefined && isLive(data);
    return goOn && seconds * 1000;
  };
}
