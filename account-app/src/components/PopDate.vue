<script setup lang="js">
import { ref, computed, watch, defineProps, defineEmits, defineExpose } from "vue";
import dayjs from "dayjs";
import tools from "@/utils/tools";

const props = defineProps({
  selectedDate: {
    type: Date,
    required: true,
  },
  formatter: {
    type: Function,
    default: null,
  },
  type: {
    type: String,
    default: null,
  },
  title: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(["date-change"]);
const showDate = ref(false);
const minDate = new Date(2021, 0, 1);
const maxDate = new Date();

const minYear = 2021;
const activeYear = ref(new Date().getFullYear());
const activeMonth = ref(new Date().getMonth() + 1);

const currentYear = computed(() => new Date().getFullYear());
const currentMonth = computed(() => new Date().getMonth() + 1);
const isDayPicker = computed(() => props.type === "month-day");
const isMonthGrid = computed(() => !isDayPicker.value);

const canPrevYear = computed(() => activeYear.value > minYear);
const canNextYear = computed(() => activeYear.value < currentYear.value);

const weekdayLabels = ["一", "二", "三", "四", "五", "六", "日"];

const padZero = (num, targetLength = 2) => {
  let str = num + "";
  while (str.length < targetLength) {
    str = "0" + str;
  }
  return str;
};

const resetMonthGrid = () => {
  activeYear.value = currentYear.value;
};

const resetDayPicker = () => {
  const d = props.selectedDate;
  if (d instanceof Date && !Number.isNaN(d.getTime())) {
    activeYear.value = d.getFullYear();
    activeMonth.value = d.getMonth() + 1;
    return;
  }
  activeYear.value = currentYear.value;
  activeMonth.value = currentMonth.value;
};

const isMonthDisabled = (month) => {
  if (activeYear.value > currentYear.value) return true;
  if (activeYear.value === currentYear.value && month > currentMonth.value) return true;
  if (activeYear.value < minYear) return true;
  return false;
};

const isMonthActive = (month) => {
  if (isDayPicker.value) {
    return activeMonth.value === month;
  }
  const d = props.selectedDate;
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return false;
  return d.getFullYear() === activeYear.value && d.getMonth() + 1 === month;
};

const isDayDisabled = (day) => {
  const date = dayjs(
    `${activeYear.value}-${padZero(activeMonth.value)}-${padZero(day)}`
  );
  if (!date.isValid()) return true;
  return date.isBefore(dayjs(minDate), "day") || date.isAfter(dayjs(maxDate), "day");
};

const isDayActive = (day) => {
  const d = props.selectedDate;
  if (!(d instanceof Date) || Number.isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === activeYear.value &&
    d.getMonth() + 1 === activeMonth.value &&
    d.getDate() === day
  );
};

const calendarCells = computed(() => {
  const monthStart = dayjs(
    `${activeYear.value}-${padZero(activeMonth.value)}-01`
  );
  const offset = (monthStart.day() + 6) % 7;
  const totalDays = monthStart.daysInMonth();
  const cells = [];

  for (let i = 0; i < offset; i += 1) {
    cells.push({ empty: true, key: `empty-${i}` });
  }
  for (let day = 1; day <= totalDays; day += 1) {
    cells.push({ empty: false, day, key: `day-${day}` });
  }
  return cells;
});

const clampActiveMonth = () => {
  if (!isMonthDisabled(activeMonth.value)) return;
  if (activeYear.value === currentYear.value) {
    activeMonth.value = currentMonth.value;
    return;
  }
  for (let month = 12; month >= 1; month -= 1) {
    if (!isMonthDisabled(month)) {
      activeMonth.value = month;
      return;
    }
  }
};

const prevYear = () => {
  if (!canPrevYear.value) return;
  activeYear.value -= 1;
  clampActiveMonth();
};

const nextYear = () => {
  if (!canNextYear.value) return;
  activeYear.value += 1;
  clampActiveMonth();
};

const pickMonth = (month) => {
  if (isMonthDisabled(month)) return;
  if (isDayPicker.value) {
    activeMonth.value = month;
    return;
  }
  const date = tools.parsePickerSelectedValues(
    [String(activeYear.value), padZero(month)],
    null
  );
  showDate.value = false;
  emit("date-change", date);
};

const selectDay = (day) => {
  if (isDayDisabled(day)) return;
  const date = tools.parsePickerSelectedValues(
    [String(activeYear.value), padZero(activeMonth.value), padZero(day)],
    "month-day"
  );
  showDate.value = false;
  emit("date-change", date);
};

const open = () => {
  if (isDayPicker.value) {
    resetDayPicker();
  } else {
    resetMonthGrid();
  }
  showDate.value = true;
};

defineExpose({
  showDate,
  open,
});

watch(showDate, (visible) => {
  if (!visible) return;
  if (isDayPicker.value) {
    resetDayPicker();
  } else {
    resetMonthGrid();
  }
});
</script>

<template>
  <van-popup
    v-model:show="showDate"
    position="bottom"
    round
    safe-area-inset-bottom
  >
    <div class="month-picker" :class="{ 'month-picker--day': isDayPicker }">
      <div class="month-picker__toolbar">
        <span class="month-picker__action" @click="showDate = false">取消</span>
        <span class="month-picker__title">{{ title || (isDayPicker ? "选择日期" : "选择年月") }}</span>
        <span class="month-picker__action month-picker__action--placeholder" />
      </div>

      <div class="month-picker__year">
        <van-icon
          name="arrow-left"
          :class="{ disabled: !canPrevYear }"
          @click="prevYear"
        />
        <span class="month-picker__year-text">{{ activeYear }} 年</span>
        <van-icon
          name="arrow"
          :class="{ disabled: !canNextYear }"
          @click="nextYear"
        />
      </div>

      <div class="month-picker__grid">
        <div
          v-for="month in 12"
          :key="month"
          class="month-picker__cell month-picker__cell--month"
          :class="{
            active: isMonthActive(month),
            disabled: isMonthDisabled(month),
          }"
          @click="pickMonth(month)"
        >
          {{ month }}月
        </div>
      </div>

      <template v-if="isDayPicker">
        <div class="month-picker__weekdays">
          <span v-for="label in weekdayLabels" :key="label">{{ label }}</span>
        </div>
        <div class="month-picker__days">
          <div
            v-for="cell in calendarCells"
            :key="cell.key"
            class="month-picker__cell month-picker__cell--day"
            :class="{
              empty: cell.empty,
              active: !cell.empty && isDayActive(cell.day),
              disabled: !cell.empty && isDayDisabled(cell.day),
            }"
            @click="!cell.empty && selectDay(cell.day)"
          >
            {{ cell.empty ? "" : cell.day }}
          </div>
        </div>
      </template>
    </div>
  </van-popup>
</template>

<style lang="less" scoped>
.month-picker {
  padding: 0 16px 16px;

  &--day {
    padding-bottom: calc(16px + env(safe-area-inset-bottom));
  }

  &__toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 44px;
    font-size: 14px;
  }

  &__title {
    font-size: 16px;
    font-weight: 600;
    color: #323233;
  }

  &__action {
    color: #969799;
    min-width: 40px;

    &--placeholder {
      visibility: hidden;
    }
  }

  &__year {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24px;
    padding: 8px 0 12px;
    font-size: 18px;
    font-weight: 600;
    color: #323233;

    .van-icon {
      font-size: 18px;
      color: #007fff;
      padding: 8px;

      &.disabled {
        color: #c8c9cc;
        pointer-events: none;
      }
    }
  }

  &__year-text {
    min-width: 96px;
    text-align: center;
  }

  &__grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    margin-bottom: 12px;
  }

  &__weekdays {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    margin-bottom: 8px;
    font-size: 12px;
    color: #969799;
    text-align: center;
  }

  &__days {
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 6px;
  }

  &__cell {
    text-align: center;
    border-radius: 8px;
    color: #323233;
    background: #f7f8fa;

    &--month {
      height: 36px;
      line-height: 36px;
      font-size: 14px;
    }

    &--day {
      height: 40px;
      line-height: 40px;
      font-size: 15px;

      &.empty {
        background: transparent;
        pointer-events: none;
      }
    }

    &.active {
      color: #fff;
      background: #007fff;
      font-weight: 600;
    }

    &.disabled {
      color: #c8c9cc;
      background: #f2f3f5;
      pointer-events: none;
    }
  }
}
</style>
