<template>
  <div class="vai-datepicker" ref="picker">
    <input
      type="text"
      :value="displayValue"
      placeholder="选择日期"
      @click="view.visible = !view.visible"
      readonly
      class="input"
    />
    <div v-if="view.visible" class="panel">
      <div class="header">
        <button @click="prevYear">«</button>
        <button @click="prevMonth">‹</button>
        <span>{{ view.year }}年 {{ view.month + 1 }}月</span>
        <button @click="nextMonth">›</button>
        <button @click="nextYear">»</button>
      </div>
      <div class="weekdays">
        <span v-for="d in ['日','一','二','三','四','五','六']" :key="d">{{d}}</span>
      </div>
      <div class="days">
        <span
          v-for="(day, i) in days"
          :key="i"
          :class="['day', { today: day.isToday, selected: day.isSelected, other: day.isOther }]"
          @click="selectDate(day.date)"
        >{{ day.text }}</span>
      </div>
      <div class="footer">
        <button @click="selectToday">今天</button>
        <button @click="clear">清空</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, useTemplateRef, watch } from 'vue'
import type { DatePickerEmits, DatePickerProps } from '../types'

defineOptions({ name: 'VaiDatePicker' })

const { modelValue } = defineProps<DatePickerProps>()
const emit = defineEmits<DatePickerEmits>()

/** 日历面板里的单个日期单元格 */
interface DayCell {
  /** 单元格显示的日号 */
  text: number
  /** 对应的真实日期 */
  date: Date
  isToday?: boolean
  isSelected?: boolean
  /** 是否属于相邻月份（灰色显示） */
  isOther?: boolean
}

/**
 * 面板视图状态：年月与展开态是一组强相关状态，
 * 用 `reactive` 聚合后模板里可以直接 `view.year`，不需要 `.value`。
 */
interface CalendarView {
  year: number
  month: number
  visible: boolean
}

const initial = new Date()
const view = reactive<CalendarView>({
  year: initial.getFullYear(),
  month: initial.getMonth(),
  visible: false
})

/** 当前选中日期，未选中时为 null */
const selectedDate = ref<Date | null>(null)

const pickerEl = useTemplateRef<HTMLDivElement>('picker')

/** 把外部 v-model 值解析成 Date，非法值一律当作未选中 */
function parseValue(value: DatePickerProps['modelValue']): Date | null {
  if (value == null || value === '') return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

function formatDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

// 支持从外部传入初始值 / 后续更新（原先 modelValue 只声明未消费）
watch(
  () => modelValue,
  (value) => {
    const date = parseValue(value)
    selectedDate.value = date
    if (date) {
      view.year = date.getFullYear()
      view.month = date.getMonth()
    }
  },
  { immediate: true }
)

const displayValue = computed(() => (selectedDate.value ? formatDate(selectedDate.value) : ''))

const days = computed<DayCell[]>(() => {
  const cells: DayCell[] = []
  const first = new Date(view.year, view.month, 1)
  const last = new Date(view.year, view.month + 1, 0)
  const prevLast = new Date(view.year, view.month, 0)
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let i = first.getDay() - 1; i >= 0; i--) {
    const day = prevLast.getDate() - i
    cells.push({ text: day, isOther: true, date: new Date(view.year, view.month - 1, day) })
  }

  for (let i = 1; i <= last.getDate(); i++) {
    const date = new Date(view.year, view.month, i)
    cells.push({
      text: i,
      date,
      isToday: date.getTime() === today.getTime(),
      isSelected: selectedDate.value?.getTime() === date.getTime()
    })
  }

  const remaining = 42 - cells.length
  for (let i = 1; i <= remaining; i++) {
    cells.push({ text: i, isOther: true, date: new Date(view.year, view.month + 1, i) })
  }

  return cells
})

function prevYear(): void {
  view.year--
}

function nextYear(): void {
  view.year++
}

function prevMonth(): void {
  if (view.month === 0) {
    view.month = 11
    view.year--
  } else {
    view.month--
  }
}

function nextMonth(): void {
  if (view.month === 11) {
    view.month = 0
    view.year++
  } else {
    view.month++
  }
}

/** 统一提交：更新选中态、把视图切到该日期所在月份并抛出事件 */
function commit(date: Date): void {
  selectedDate.value = date
  view.year = date.getFullYear()
  view.month = date.getMonth()
  const value = formatDate(date)
  emit('update:modelValue', value)
  emit('change', value)
  view.visible = false
}

function selectDate(date: Date): void {
  commit(date)
}

function selectToday(): void {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  commit(today)
}

function clear(): void {
  selectedDate.value = null
  emit('update:modelValue', '')
  view.visible = false
}

function handleDocumentClick(event: MouseEvent): void {
  const el = pickerEl.value
  if (el && !el.contains(event.target as Node)) {
    view.visible = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
})
</script>

<style scoped>
.vai-datepicker { position: relative; display: inline-block; width: 220px; }
.input {
  width: 100%;
  padding: 8px 12px;
  font-size: 14px;
  background: #fff;
  border: 1px solid var(--vai-border-color);
  border-radius: 4px;
  cursor: pointer;
}
.panel {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 2000;
  width: 322px;
  padding: 12px;
  background: #fff;
  border: 1px solid var(--vai-border-color-light);
  border-radius: 4px;
  box-shadow: var(--vai-box-shadow);
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px;
  margin-bottom: 12px;
}
.header button {
  padding: 0 8px;
  font-size: 16px;
  background: none;
  border: none;
  cursor: pointer;
}
.header span { flex: 1; text-align: center; font-size: 14px; font-weight: 500; }
.weekdays, .days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}
.weekdays { margin-bottom: 8px; }
.weekdays span {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  font-size: 12px;
  color: var(--vai-text-color-secondary);
}
.day {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 36px;
  font-size: 14px;
  cursor: pointer;
  border-radius: 4px;
}
.day:hover { color: var(--vai-color-primary); background: var(--vai-color-primary-light-9); }
.day.today { color: var(--vai-color-primary); font-weight: 600; }
.day.selected { color: #fff; background: var(--vai-color-primary); }
.day.other { color: var(--vai-text-color-placeholder); }
.footer {
  display: flex;
  justify-content: space-between;
  padding: 8px;
  margin-top: 12px;
  border-top: 1px solid var(--vai-border-color-lighter);
}
.footer button {
  padding: 4px 8px;
  font-size: 12px;
  color: var(--vai-color-primary);
  background: none;
  border: none;
  cursor: pointer;
}
</style>
