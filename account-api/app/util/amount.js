"use strict";

const AMOUNT_PRECISION = 2;

const getFactor = (precision = AMOUNT_PRECISION) => Math.pow(10, precision);

const toInteger = (value, precision = AMOUNT_PRECISION) => {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.round(num * getFactor(precision));
};

const fromInteger = (intValue, precision = AMOUNT_PRECISION) => {
  return Number((intValue / getFactor(precision)).toFixed(precision));
};

const add = (...values) => {
  const sum = values.reduce((acc, val) => acc + toInteger(val), 0);
  return fromInteger(sum);
};

const subtract = (a, b) => {
  return fromInteger(toInteger(a) - toInteger(b));
};

const normalize = (value) => {
  return fromInteger(toInteger(value));
};

module.exports = {
  AMOUNT_PRECISION,
  add,
  subtract,
  normalize,
};
