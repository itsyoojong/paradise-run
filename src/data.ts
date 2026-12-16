export const foods = [
  { id: 'chicken', label: '치킨', emoji: '🍗', message: '오늘 지도에 남길 건 바삭한 닭다리 한 바퀴.' },
  { id: 'sweet-potato', label: '고구마', emoji: '🍠', message: '지도 위에 길쭉한 고구마를 수확할 시간입니다.' },
] as const

export type Food = (typeof foods)[number]
export const distances = [3, 5, 7, 10] as const
export type GoalDistance = (typeof distances)[number]

export const deliveryFoods = [
  { id: 'chicken', label: '치킨', emoji: '🍗', shape: 'chicken', operation: '치킨을 기다리며 가볍게 한 바퀴', message: '가볍게 한 바퀴 돌고 집에서 바삭한 치킨을 즐겨요.' },
  { id: 'sweet-potato', label: '고구마', emoji: '🍠', shape: 'sweet-potato', operation: '고구마를 기다리며 가볍게 한 바퀴', message: '오늘의 고구마는 지도에도, 식탁에도.' },
  { id: 'burger', label: '햄버거', emoji: '🍔', shape: 'standard', operation: '햄버거를 기다리며 가볍게 한 바퀴', message: '동네를 가볍게 달리고 집에서 햄버거를 즐겨요.' },
  { id: 'pizza', label: '피자', emoji: '🍕', shape: 'standard', operation: '피자를 기다리며 가볍게 한 바퀴', message: '피자는 한 판, 오늘의 코스는 한 바퀴.' },
  { id: 'other', label: '기타', emoji: '🥡', shape: 'standard', operation: '배달을 기다리며 가볍게 한 바퀴', message: '오늘의 결승선은 현관문.' },
] as const

export type DeliveryFood = (typeof deliveryFoods)[number]
