const science = (name) => ({ name, field: "science" });
const software = (name) => ({ name, field: "software" });

export const GIANTS = [
  [science("Georges Lemaître"), software("Ada Lovelace"), science("Vera Rubin"), software("Linus Torvalds"), science("Johannes Kepler")],
  [software("Dennis Ritchie"), science("Edwin Hubble"), software("Grace Hopper"), science("Stephen Hawking"), software("Guido van Rossum")],
  [science("Albert Einstein"), software("Tim Berners-Lee"), science("Katherine Johnson"), software("Ken Thompson"), science("Eugene Parker")],
  [software("Ian Murdock"), science("Galileu Galilei"), software("Donald Knuth"), science("Henrietta Leavitt"), software("Brian Kernighan")],
  [science("Isaac Newton"), software("James Gosling"), science("Carl Sagan"), software("Alan Turing"), science("César Lattes")],
  [software("Barbara Liskov"), science("Max Planck"), software("Bram Moolenaar"), science("George Coyne"), software("Brian Behlendorf")],
];
