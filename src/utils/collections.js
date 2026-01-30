export const distinct = (arr, key) => {
  const result = [];
  const map = new Map();
  for (const item of arr) {
    if (!map.has(item[key])) {
      map.set(item[key], true); // set any value to Map
      result.push(item);
    }
  }
  return result;
};
