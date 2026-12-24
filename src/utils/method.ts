export function getRandomId() {
  return Math.round(Math.random() * Math.pow(10, 9)).toString(36)
}