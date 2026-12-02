export const randomString = (length = 6) => Math.random().toString(36).slice(2, 2 + length);

export const roundMoney = (value) => Math.round(value * 100) / 100;

export const sum = (numbers) => roundMoney(numbers.reduce((a, b) => a + b, 0));

export const isSortedAsc = (arr) => arr.every((v, i) => i === 0 || arr[i - 1] <= v);

export const isSortedDesc = (arr) => arr.every((v, i) => i === 0 || arr[i - 1] >= v);
