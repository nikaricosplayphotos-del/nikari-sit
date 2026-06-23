export type CardPosition = {
  top?: string;
  right?: string;
  bottom?: string;
  left?: string;
  rotate: number;
};

export type FloatingCardLayout = {
  mobile: CardPosition;
  desktop: CardPosition;
};

type FixedSlot = {
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
};

// Slots fixos ao redor do bloco central — testados para não sobrepor texto nem uns aos outros.
const DESKTOP_SLOTS: FixedSlot[] = [
  { left: 21, top: 13 },
  { left: 67, top: 12 },
  { left: 13, top: 41 },
  { left: 71, top: 43 },
  { left: 24, top: 66 }
];

const MOBILE_SLOTS: FixedSlot[] = [
  { left: 3, top: 11 },
  { right: 3, top: 13 },
  { left: 4, top: 39 },
  { right: 4, top: 41 },
  { left: 5, bottom: 23 }
];

function randomBetween(min: number, max: number) {
  return min + Math.random() * (max - min);
}

function shuffle<T>(items: T[]) {
  const copy = [...items];

  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }

  return copy;
}

function slotToPosition(slot: FixedSlot): CardPosition {
  const position: CardPosition = {
    rotate: Number(randomBetween(-14, 14).toFixed(1))
  };

  if (slot.left !== undefined) {
    position.left = `${slot.left}%`;
  }

  if (slot.right !== undefined) {
    position.right = `${slot.right}%`;
  }

  if (slot.top !== undefined) {
    position.top = `${slot.top}%`;
  }

  if (slot.bottom !== undefined) {
    position.bottom = `${slot.bottom}%`;
  }

  return position;
}

export function generateFloatingCardLayouts(count = 5): FloatingCardLayout[] {
  const desktopSlots = shuffle(DESKTOP_SLOTS).slice(0, count);
  const mobileSlots = shuffle(MOBILE_SLOTS).slice(0, count);

  return desktopSlots.map((_, index) => ({
    desktop: slotToPosition(desktopSlots[index]),
    mobile: slotToPosition(mobileSlots[index])
  }));
}
