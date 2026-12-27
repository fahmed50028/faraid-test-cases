# Faraid test cases

250 Islamic inheritance cases (faraid, also called mirath or mawarith). Each case gives the family, the expected
share of every heir, and the source the answer comes from. The cases cover five schools of law: Hanafi, Maliki,
Shafi'i, Hanbali and Ja'fari.

These are the cases [FaraidPro](https://www.faraidpro.com) tests its calculator against. The live result for every
case is on the [public test suite](https://www.faraidpro.com/test-suite).

Use them to test your own calculator, to evaluate a language model, or to study where the schools differ.

## Files

| File | What it holds |
|---|---|
| `cases/*.json` | The 250 cases in 11 groups. These are the source files. |
| `cases-by-school.jsonl` | One line per case and school (862 lines), with each school's expected shares already worked out. Use this in code. |
| `cases-by-school.csv` | The same 862 rows for a spreadsheet. |
| `scripts/build.mjs` | Checks the cases and rebuilds the two flat files. |

| Group | Cases | Topic |
|---|---|---|
| `01-basic` | 37 | Fixed shares and the residue |
| `02-hajb` | 18 | Exclusion of one heir by another (hajb) |
| `03-awl` | 14 | Shares that add up to more than the estate ('awl) |
| `04-radd` | 14 | Shares that add up to less than the estate (radd) |
| `05-special` | 2 | Two named cases: al-Mushtaraka and al-Akdariyya |
| `06-grandfather` | 13 | The grandfather with brothers and sisters, including named cases |
| `07-agnates` | 24 | Order among the male-line relatives ('asaba), down to great-grandchildren |
| `08-mixed` | 14 | Several rules in one case |
| `09-jafari` | 38 | Ja'fari cases |
| `10-coverage` | 58 | Further combinations across the heir types |
| `11-dhawil-arham` | 18 | Distant kindred (dhawu al-arham) |

## Format

One case from `cases/03-awl.json`:

```json
{
  "id": "awl-008",
  "title": "Husband + 2 full sisters + mother (6 to 8)",
  "source": "Al-Rahabiyya",
  "heirs": { "husband": 1, "sister": 2, "mother": 1 },
  "expected": { "husband": "3/8", "sister": "1/2", "mother": "1/8" },
  "awl": true
}
```

| Field | Meaning |
|---|---|
| `id` | Unique, stable identifier. |
| `title` | The family, in words. |
| `source` | Where the expected answer comes from. Numbers such as `4:11` are Qur'an verses. |
| `madhabs` | The schools the case applies to. If it's missing, the case applies to the four Sunni schools. |
| `heirs` | The living relatives and how many of each. The keys are listed below. |
| `expected` | The share of the whole estate that goes to **all heirs of that type together**, as a reduced fraction. `"1"` is the whole estate and `"0"` means excluded. |
| `awl`, `radd` | Present when the case states whether 'awl or radd applies. |
| `overrides` | The shares for a school that differs from `expected`. Only the heirs that change are listed. |
| `input` | An option the case depends on (see Options). |
| `notes` | The working, for some of the harder cases. |

In `cases-by-school.jsonl` and the CSV, `overrides` are already applied, so each row has the final shares for one school.
There, `input` is called `options` and the group name is in `group`.

In 13 of the 862 rows the shares add up to less than 1, because the rest doesn't go to any of the listed heirs. In the
Sunni rows it goes to the public treasury (Bayt al-Mal), and in the one Ja'fari row (`jaf-021`) to the Imam.

### Heir keys

| Key | Relative |
|---|---|
| `husband`, `wife` | Husband, wife |
| `son`, `daughter` | Son, daughter |
| `sonOfSon`, `daughterOfSon` | Son's son, son's daughter |
| `sonOfSonOfSon`, `daughterOfSonOfSon` | Son's son's son, son's son's daughter |
| `sonOfDaughter`, `daughterOfDaughter` | Daughter's son, daughter's daughter |
| `father`, `mother` | Father, mother |
| `grandfather`, `greatGrandfather` | Paternal grandfather, paternal great-grandfather |
| `grandmother` | Paternal grandmother |
| `maternalGrandmother`, `maternalGrandfather` | Maternal grandmother, maternal grandfather |
| `brother`, `sister` | Full brother, full sister |
| `paternalBrother`, `paternalSister` | Paternal half-brother, paternal half-sister |
| `maternalBrother`, `maternalSister` | Maternal half-brother, maternal half-sister |
| `nephew`, `daughterOfBrother` | Full brother's son, full brother's daughter |
| `paternalNephew`, `daughterOfPaternalBrother` | Paternal half-brother's son, paternal half-brother's daughter |
| `sonOfSister`, `daughterOfSister` | Full sister's son, full sister's daughter |
| `sonOfMaternalSibling` | Maternal half-sibling's son |
| `uncle` | Paternal uncle (the father's full brother) |
| `paternalUncle` | The father's paternal half-brother |
| `cousin` | Paternal uncle's son |
| `paternalCousin` | Son of the father's paternal half-brother |
| `paternalAunt` | Paternal aunt (the father's sister) |
| `maternalUncle`, `maternalAunt` | Maternal uncle, maternal aunt |

### Options

Five cases depend on a position that later scholars and modern laws take differently from the classical one. They carry
an `input` field:

| Option | Cases | Meaning |
|---|---|---|
| `raddToSpouseMode: "contemporary"` | `radd-011` to `radd-014` | The surplus returns to a husband or wife who is the only heir. Without the option, the cases follow the classical position, where it does not. |
| `dhawilArhamMode: "contemporary"` | `ar-004` | Distant kindred inherit in the Maliki and Shafi'i schools. Without the option, the cases follow the classical position of those two schools, where they do not. |

## Where the answers come from

The expected shares come from the source named in each case: the Qur'an, hadith collections, and works such as
al-Sirajiyya, al-Rahabiyya, al-Mughni, Mukhtasar Khalil and Shara'i' al-Islam. They were not produced by running the
calculator.

Where the schools differ, the case says so in `madhabs`, `overrides`, `source` or `notes`. FaraidPro's
[methodology page](https://www.faraidpro.com/methodology) describes the positions its calculator follows, and the
[schools page](https://www.faraidpro.com/schools) lists common cases where the five schools give different results.

## Limits

- The cases were compiled by the FaraidPro team. No scholar's review of the set has been published yet.
- This is not a fatwa and not legal advice. For a real estate, ask a qualified scholar and a lawyer where you live.
- Each case is one estate with living heirs only. There are no debts, bequests or deaths in sequence.
- Sources are short references (a verse, a hadith number or a book), without page numbers.
- 250 cases can't cover every family. A calculator that passes all of them can still be wrong elsewhere.

## Report an error

If you believe a case is wrong, please [open an issue](https://github.com/fahmed50028/faraid-test-cases/issues) with the
case `id` and the source for the answer you expect. You can also write to support@faraidpro.com.

## Rebuild the flat files

```
node scripts/build.mjs
```

It needs Node.js 18 or newer and no other packages. It stops with a list of problems if a case is malformed.

## Licence and credit

The cases are free to use, share and adapt under the
[Creative Commons Attribution 4.0 licence](https://creativecommons.org/licenses/by/4.0/). Please credit:

> FaraidPro test cases, https://www.faraidpro.com/test-suite

To cite them in a paper, see `CITATION.cff`.
