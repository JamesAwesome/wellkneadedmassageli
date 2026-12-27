// Turns facts into the words a sentence needs.

const words = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** "one room", "two rooms". */
export function count(n: number, noun: string): string {
  return `${words[n] ?? n} ${noun}${n === 1 ? "" : "s"}`;
}

/** "A, B and C". */
export function list(names: readonly string[]): string {
  return new Intl.ListFormat("en-GB").format(names); // en-GB: no comma before "and"
}
