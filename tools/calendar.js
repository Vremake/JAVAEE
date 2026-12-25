// Generate once, not in the browser. Positive lunar months exclude leap months.
import {Lunar} from 'lunar-javascript'
import {writeFile} from 'node:fs/promises'

const dates = []
for (let year = 1900; year <= 2100; year++) {
  const spring = Lunar.fromYmd(year, 1, 1)
  const terms = spring.getJieQiTable()
  const days = [spring.getSolar(), terms['清明'], ...[[5,5], [7,7], [8,15], [9,9]].map(
    ([month, day]) => Lunar.fromYmd(year, month, day).getSolar()), terms.DONG_ZHI]
  dates.push(days.map(day => {
    if (day.getYear() !== year) throw Error(`Unexpected date: ${day.toYmd()}`)
    return day.getMonth() * 100 + day.getDay()
  }))
}
await writeFile('festivals.json', JSON.stringify(dates) + '\n')
