export const firstName = (fullName: string) => fullName.trim().split(/\s+/)[0];

const TITLES = /^(mr|mrs|ms|miss|mx|dr|prof|professor|chief|engr|barr|arc|alhaji|alhaja|rev|pastor|sir|madam|hon)\.?$/i;

/** For "Hi Kemi,". Someone given with a title keeps their whole name, so nobody is greeted "Hi Dr,". */
export const greetingName = (fullName: string) =>
  TITLES.test(firstName(fullName)) ? fullName.trim() : firstName(fullName);

/** "Ada", "Ada and Ben", "Ada, Ben and Chi". */
export const listNames = (names: string[]) =>
  names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
