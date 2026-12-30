const canScroll = (element: Element, deltaY: number) => {
  const { scrollTop, scrollHeight, clientHeight } = element;
  if (!/auto|scroll/.test(getComputedStyle(element).overflowY)) return false;
  return deltaY > 0 ? scrollTop + clientHeight < scrollHeight - 1 : scrollTop > 0;
};

/** 触れた場所から root までに、その向きへまだスクロールできる要素があるか。 */
export const scrollsInside = (root: Element, target: Element, deltaY: number) => {
  for (let at: Element | null = target; at && at !== root; at = at.parentElement) {
    if (canScroll(at, deltaY)) return true;
  }
  return false;
};
