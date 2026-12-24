export function getRandomId() {
  return (Math.random() * Math.pow(10, 9)).toString(36)
}