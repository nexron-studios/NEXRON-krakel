/** Fisher-Yates over the indices 0 to `size - 1`. */
export const shuffledIndices = (size: number, random: () => number = Math.random): number[] => {
  const indices = Array.from({ length: size }, (_, index) => index)
  for (let index = indices.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1))
    ;[indices[index], indices[other]] = [indices[other]!, indices[index]!]
  }
  return indices
}
