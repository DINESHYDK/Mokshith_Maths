/**
 * Kid-friendly mental-math hint / shortcut generator.
 * Pure module — gives gentle, intuitive strategies instead of just revealing a bare answer.
 */

export function buildMentalHint(op, a, b, answer) {
  switch (op) {
    case 'add':
      return buildAdditionHint(a, b, answer);
    case 'sub':
      return buildSubtractionHint(a, b, answer);
    case 'mul':
      return buildMultiplicationHint(a, b, answer);
    default:
      return `${a} and ${b} make ${answer}.`;
  }
}

function buildAdditionHint(a, b, answer) {
  const big = Math.max(a, b);
  const small = Math.min(a, b);

  // Near-doubles: e.g. 6 + 7 -> 6 + 6 = 12, plus 1 = 13
  if (big - small === 1 && small >= 3) {
    return `Double ${small} is ${small * 2}, plus 1 = ${answer}.`;
  }

  // Doubles: e.g. 8 + 8 -> 16
  if (a === b) {
    return `Double ${a} makes ${answer}.`;
  }

  // Make-10 bridge when crossing a ten (e.g. 9 + 7 -> 9 + 1 = 10, plus 6 = 16)
  const toNextTen = (10 - (big % 10)) % 10;
  if (toNextTen > 0 && small > toNextTen) {
    const nextTen = big + toNextTen;
    const leftover = small - toNextTen;
    return `${big} + ${toNextTen} = ${nextTen}, plus ${leftover} = ${answer}.`;
  }

  // Add tens then ones when small >= 10
  if (small >= 10) {
    const tens = Math.floor(small / 10) * 10;
    const ones = small % 10;
    if (ones > 0) {
      return `${big} + ${tens} = ${big + tens}, plus ${ones} = ${answer}.`;
    }
  }

  return `Count up ${small} from ${big}: ${answer}.`;
}

function buildSubtractionHint(a, b, answer) {
  if (b === 0) return `Taking away 0 leaves ${a}.`;
  if (a === b) return `Any number minus itself is 0.`;

  // Bridge down to 10 (e.g. 14 - 6 -> 14 - 4 = 10, minus 2 = 8)
  const ones = a % 10;
  if (a > 10 && ones > 0 && b > ones && a - ones >= 10) {
    const tenMark = a - ones;
    const leftover = b - ones;
    return `${a} - ${ones} = ${tenMark}, minus ${leftover} = ${answer}.`;
  }

  // Subtract 9 trick
  if (b === 9 && a >= 10) {
    return `${a} - 10 = ${a - 10}, plus 1 = ${answer}.`;
  }

  // Subtract 10s then 1s
  if (b >= 10) {
    const tens = Math.floor(b / 10) * 10;
    const rem = b % 10;
    if (rem > 0) {
      return `${a} - ${tens} = ${a - tens}, minus ${rem} = ${answer}.`;
    }
  }

  // Think-addition for small gaps
  if (answer <= 4 && a > b) {
    return `Think: ${b} + ${answer} = ${a}.`;
  }

  return `${a} take away ${b} leaves ${answer}.`;
}

function buildMultiplicationHint(a, b, answer) {
  const big = Math.max(a, b);
  const small = Math.min(a, b);

  if (small === 0) return `Anything × 0 is 0.`;
  if (small === 1) return `Anything × 1 stays ${big}.`;
  if (small === 2) return `Double ${big} = ${answer}.`;
  if (small === 10) return `Put a 0 after ${big}: ${answer}.`;

  // Square anchor (e.g. 8 × 7 -> 7 × 7 = 49, plus 7 = 56)
  if (big - small === 1 && small >= 4) {
    const sq = small * small;
    return `${small} × ${small} = ${sq}, plus ${small} = ${answer}.`;
  }

  // Double-double for ×4
  if (small === 4) {
    return `Double ${big} (${big * 2}), then double again = ${answer}.`;
  }

  // ×5 = half of ×10
  if (small === 5) {
    return `${big} × 10 = ${big * 10}, half of that = ${answer}.`;
  }

  // ×9 = ×10 minus 1 group
  if (small === 9) {
    return `${big} × 10 = ${big * 10}, minus ${big} = ${answer}.`;
  }

  // ×6, ×7, ×8 using ×5 anchor
  if (small >= 6 && small <= 8) {
    const fivePart = 5 * big;
    const extraGroups = small - 5;
    const extraVal = extraGroups * big;
    return `5 × ${big} = ${fivePart}, plus ${extraGroups} × ${big} (${extraVal}) = ${answer}.`;
  }

  // Split 2-digit number into tens + ones
  if (big >= 11) {
    const tens = Math.floor(big / 10) * 10;
    const ones = big % 10;
    return `(${tens} × ${small}) + (${ones} × ${small}) = ${tens * small} + ${ones * small} = ${answer}.`;
  }

  return `${small} groups of ${big} = ${answer}.`;
}
