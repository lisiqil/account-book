import dayjs from "dayjs";

const padZero = (num, targetLength = 2) => {
  let str = num + "";
  while (str.length < targetLength) {
    str = "0" + str;
  }
  return str;
};

const toNumber = (value) => {
  if (value == null) return NaN;
  if (typeof value === "object") {
    if ("value" in value) return toNumber(value.value);
    if ("text" in value) return toNumber(value.text);
  }
  const digits = String(value).replace(/\D/g, "");
  return digits ? parseInt(digits, 10) : NaN;
};

const extractRawValues = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (payload?.selectedValues?.length) return payload.selectedValues;
  if (payload?.selectedOptions?.length) {
    return payload.selectedOptions.map((item) => item.value ?? item.text ?? "");
  }
  if (typeof payload === "string") return payload.split(/[,/-]/);
  return [];
};

/** 将 Vant DatePicker 的值转为 Date（兼容 iOS Safari） */
const parsePickerSelectedValues = (payload, type = null) => {
  const numbers = extractRawValues(payload).map(toNumber).filter((n) => !Number.isNaN(n));

  if (type === "month-day") {
    if (numbers.length >= 3) {
      const [year, month, day] = numbers;
      if (!year || !month || !day) return dayjs().startOf("day").toDate();
      return dayjs(`${year}-${padZero(month)}-${padZero(day)}`).toDate();
    }
    const [month, day] = numbers;
    const year = dayjs().year();
    if (!month || !day) return dayjs().startOf("day").toDate();
    return dayjs(`${year}-${padZero(month)}-${padZero(day)}`).toDate();
  }

  const [year, month] = numbers;
  if (!year || !month) return dayjs().startOf("month").toDate();
  return dayjs(`${year}-${padZero(month)}-01`).toDate();
};

const AMOUNT_PRECISION = 2;

const getAmountFactor = (precision = AMOUNT_PRECISION) => Math.pow(10, precision);

const toAmountInteger = (value, precision = AMOUNT_PRECISION) => {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.round(num * getAmountFactor(precision));
};

const fromAmountInteger = (intValue, precision = AMOUNT_PRECISION) => {
  return Number((intValue / getAmountFactor(precision)).toFixed(precision));
};

/** 精确加法 */
const amountAdd = (...values) => {
  const sum = values.reduce((acc, val) => acc + toAmountInteger(val), 0);
  return fromAmountInteger(sum);
};

/** 精确减法 */
const amountSub = (a, b) => {
  return fromAmountInteger(toAmountInteger(a) - toAmountInteger(b));
};

/** 规范化金额（提交/存储前） */
const normalizeAmount = (value) => {
  return fromAmountInteger(toAmountInteger(value));
};

/** 格式化金额展示，固定两位小数 */
const formatAmount = (value) => {
  return fromAmountInteger(toAmountInteger(value)).toFixed(AMOUNT_PRECISION);
};

const useCheckUername = (username) => {
  const reg = /^\w{4,20}$/g;
  return reg.test(username);
};

const useCheckPassword = (password) => {
  const reg = /(?!^\d+$)(?!^[A-Za-z]+$)(?!^_+$)^\w{8,20}$/g;
  return reg.test(password);
};

export default {
  parsePickerSelectedValues,
  amountAdd,
  amountSub,
  normalizeAmount,
  formatAmount,
  useCheckUername,
  useCheckPassword,
};
