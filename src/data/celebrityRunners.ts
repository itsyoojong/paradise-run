export interface CelebrityRunner {
  id: string
  nameKo: string
  nameOriginal: string
  occupation: string
  country: string
  eventName: string
  eventYear: number
  eventDistanceKm: number
  finishTimeSeconds: number
  timingType: 'net' | 'gun' | 'unspecified'
  averagePaceSecondsPerKm: number
  averagePaceFormatted: string
  sourceUrl: string
  sourceLabel: string
  sourceType: 'official_result' | 'organizer' | 'news' | 'official_social'
  verified: boolean
  verifiedAt: string
  occupationGroup: 'acting' | 'music' | 'ball-sports' | 'media' | 'other' | 'other-sports'
}

type Race = Pick<CelebrityRunner, 'eventName' | 'eventYear' | 'eventDistanceKm' | 'sourceUrl' | 'sourceLabel' | 'sourceType'>
type RunnerRow = [
  id: string, nameKo: string, nameOriginal: string, occupation: string, country: string,
  group: CelebrityRunner['occupationGroup'], race: Race, time: string,
  timing?: CelebrityRunner['timingType'],
]

const marathonKm = 42.195
const verifiedAt = '2026-11-14'

function race(eventName: string, eventYear: number, sourceUrl: string, sourceLabel: string,
  sourceType: Race['sourceType'] = 'organizer', eventDistanceKm = marathonKm): Race {
  return { eventName, eventYear, eventDistanceKm, sourceUrl, sourceLabel, sourceType }
}

const nyc2025 = race('TCS 뉴욕시 마라톤', 2025, 'https://prod.nyrr.org/media-center/news/2025/11/03/new-york-road-runners-breaks-record-again-as-2025-tcs-new-york-city-marathon-becomes', '뉴욕 로드 러너스 대회 발표')
const nyc2026 = race('TCS 뉴욕시 마라톤', 2026, 'https://prod.nyrr.org/media-center/news/2026/11/02/2026-tcs-new-york-city-marathon-becomes-the-first-marathon-ever-to-exceed-60000-finisher-mark', '뉴욕 로드 러너스 대회 발표')
function nyrrResult(event: Race, bib: number): Race {
  return {
    ...event,
    sourceUrl: `https://results.nyrr.org/event/M${event.eventYear}/result/${bib}`,
    sourceLabel: '뉴욕 로드 러너스 공식 기록실',
    sourceType: 'official_result',
  }
}

const london2026 = race('TCS 런던 마라톤', 2026, 'https://www.londonmarathonevents.co.uk/london-marathon/celebrity-flash-quotes', '런던 마라톤 주최 측 발표')
const london2021 = race('버진 머니 런던 마라톤', 2021, 'https://www.londonmarathonevents.co.uk/london-marathon/article/quotes-from-celebrity-finishers', '런던 마라톤 주최 측 발표')
const london2007 = race('플로라 런던 마라톤', 2007, 'https://www.worldmarathonmajors.com/content-hub/2007-flora-london-marathon-celebrity-quotes', '월드 마라톤 메이저스 발표')
const seoul2023 = race('서울마라톤 겸 동아마라톤', 2023, 'https://www.donga.com/news/shareiframe?idx=article%2Fall%2F20230319%2F118420935%2F1', '동아일보 공동 주최 보도', 'organizer', 10)
const boston2021 = race('보스턴 마라톤', 2021, 'https://www.baa.org/news/125th-boston-marathon-post-race-stats-and-storylines/', '보스턴 육상 협회 대회 발표')
const nyc2024 = race('TCS 뉴욕시 마라톤', 2024, 'https://results.nyrr.org/event/M2024', '뉴욕 로드 러너스 공식 기록실', 'official_result')
const nyc2021 = race('TCS 뉴욕시 마라톤', 2021, 'https://results.nyrr.org/event/M2021', '뉴욕 로드 러너스 공식 기록실', 'official_result')
const chuncheon = (url: string, km = marathonKm) => race('조선일보 춘천마라톤', 2023, url, '조선일보 공동 주최 보도', 'organizer', km)

// One representative finish per person. See docs/celebrity-records.md for selection notes.
const records: RunnerRow[] = [
  ['kwon-hwa-woon', '권화운', '권화운', '배우', '대한민국', 'acting', race('보스턴 마라톤', 2026, 'https://sports.khan.co.kr/article/202604220851003', '스포츠경향 대회 결과 보도', 'news'), '2:44:42'],
  ['im-si-wan', '임시완', '임시완', '배우·가수', '대한민국', 'acting', chuncheon('https://v.daum.net/v/p0o2ysJG3w', 10), '0:45:21'],
  ['park-bo-gum', '박보검', '박보검', '배우', '대한민국', 'acting', race('BMW 베를린 마라톤', 2026, 'https://v.daum.net/v/20260928094848661', 'JTBC 대회 결과 보도', 'news'), '4:53:16'],
  ['jennifer-connelly', '제니퍼 코널리', 'Jennifer Connelly', '배우', '미국', 'acting', nyrrResult(nyc2026, 21546), '3:40:09', 'net'],
  ['oliver-phelps', '올리버 펠프스', 'Oliver Phelps', '배우', '영국', 'acting', nyrrResult(nyc2025, 55120), '5:06:50', 'net'],
  ['maria-canals-barrera', '마리아 카날스바레라', 'Maria Canals-Barrera', '배우', '미국', 'acting', nyrrResult(nyc2026, 14611), '7:20:16', 'net'],
  ['ben-gibbard', '벤 기버드', 'Benjamin Gibbard', '가수', '미국', 'music', nyrrResult(nyc2025, 22132), '3:36:07', 'net'],
  ['sean', '션', 'Sean (노승환)', '가수', '미국', 'music', chuncheon('https://v.daum.net/v/20231030163357843'), '3:37:07'],
  ['harry-judd', '해리 저드', 'Harry Judd', '드러머', '영국', 'music', london2026, '3:05:25'],
  ['yui-oguri', '오구리 유이', '小栗有以', '가수', '일본', 'music', race('도쿄 마라톤', 2025, 'https://origin.daily.co.jp/general/2025/03/02/0018706863.shtml', '데일리스포츠 대회 결과 보도', 'news'), '5:25:28', 'net'],
  ['danielle-marsh', '다니엘', 'Danielle Marsh (모지혜)', '가수', '대한민국·호주', 'music', race('TCS 시드니 마라톤 10km', 2025, 'https://www.multisportaustralia.com.au/races/sydney-marathon-2025/events/3/results/individuals/57222/', '시드니 마라톤 공식 기록실', 'official_result', 10), '0:47:27'],
  ['david-villa', '다비드 비야', 'David Villa', '축구 선수', '스페인', 'ball-sports', race('산 실베스트레 바예카나 인터나시오날', 2020, 'https://sansilvestrevallecana.com/clasificacionGeneral.php', '대회 공식 기록실', 'official_result', 10), '0:38:09', 'net'],
  ['aaron-ramsey', '에런 램지', 'Aaron Ramsey', '축구 선수', '영국', 'ball-sports', race('카디프 하프마라톤', 2026, 'https://www.cardiffhalfmarathon.co.uk/ramsey-wins-battle-of-welsh-sporting-legends/', '카디프 하프마라톤 주최 측 발표', 'organizer', 21.0975), '1:22:09'],
  ['lee-young-pyo', '이영표', '이영표', '축구 선수', '대한민국', 'ball-sports', seoul2023, '0:45:25'],
  ['alex-cora', '알렉스 코라', 'Alex Cora', '야구 선수·감독', '푸에르토리코', 'ball-sports', nyrrResult(nyc2025, 7556), '4:37:51', 'net'],
  ['andrew-strauss', '앤드루 스트라우스', 'Andrew Strauss', '크리켓 선수', '영국', 'ball-sports', london2021, '3:51:16'],
  ['laura-robson', '로라 롭슨', 'Laura Robson', '테니스 선수', '영국', 'ball-sports', london2026, '3:28:16'],
  ['kian84', '기안84', '기안84 (김희민)', '웹툰 작가·방송인', '대한민국', 'media', nyrrResult(nyc2024, 50223), '4:48:16', 'net'],
  ['casey-neistat', '케이시 나이스탯', 'Casey Neistat', '영상 크리에이터', '미국', 'media', nyrrResult(nyc2025, 5971), '2:57:41', 'net'],
  ['floella-benjamin', '플로엘라 벤저민', 'Floella Benjamin', '방송 진행자·배우', '영국', 'media', london2007, '5:51:39'],
  ['pia-wurtzbach', '피아 부르츠바흐', 'Pia Wurtzbach', '방송인·미스 유니버스', '필리핀', 'media', nyrrResult(race('TCS 뉴욕시 마라톤', 2022, 'https://results.nyrr.org/event/M2022', '뉴욕 로드 러너스 공식 기록실', 'official_result'), 55652), '6:29:32', 'net'],
  ['zarna-garg', '자르나 가르그', 'Zarna Garg', '코미디언·작가', '미국', 'media', nyrrResult(nyc2026, 14489), '9:21:51', 'net'],
  ['gordon-ramsay', '고든 램지', 'Gordon Ramsay', '셰프', '영국', 'other', london2007, '4:20:11'],
  ['meredith-kopit-levien', '메러디스 코핏 레비엔', 'Meredith Kopit Levien', '언론사 경영인', '미국', 'other', nyrrResult(nyc2026, 14618), '5:11:38', 'net'],
  ['ahn-cheol-soo', '안철수', '안철수', '정치인·기업가', '대한민국', 'other', chuncheon('https://www.chosun.com/sports/sports_general/2023/10/30/CZHDI3RLGZFPJEGZD7IK33577E/?outputType=amp'), '4:33:04'],
  ['daniel-humm', '다니엘 훔', 'Daniel Humm', '셰프', '스위스', 'other', nyrrResult(nyc2021, 4318), '3:04:15', 'net'],
  ['sebastian-vettel', '세바스티안 베텔', 'Sebastian Vettel', 'F1 드라이버', '독일', 'other-sports', london2026, '2:59:08'],
  ['danica-patrick', '대니카 패트릭', 'Danica Patrick', '자동차 경주 선수', '미국', 'other-sports', boston2021, '4:01:21'],
  ['saori-yoshida', '요시다 사오리', '吉田沙保里', '레슬링 선수', '일본', 'other-sports', race('JAL 호놀룰루 마라톤', 2022, 'https://www.atpress.ne.jp/releases/338329/att_338329_1.pdf', '호놀룰루 마라톤 일본 사무국 발표'), '6:54:07'],
  ['chris-newton', '크리스 뉴턴', 'Chris Newton', '사이클 선수', '영국', 'other-sports', race('TCS 런던 마라톤', 2024, 'https://www.londonmarathonevents.co.uk/london-marathon/article/records-tumble-as-london-celebrates-its-biggest-marathon', '런던 마라톤 주최 측 발표'), '2:38:28'],
]

export const celebrityRunners: readonly CelebrityRunner[] = records.map(([
  id, nameKo, nameOriginal, occupation, country, occupationGroup, raceDetails, time, timingType = 'unspecified',
]) => {
  const [hours, minutes, seconds] = time.split(':').map(Number)
  const finishTimeSeconds = hours * 3600 + minutes * 60 + seconds
  const averagePaceSecondsPerKm = finishTimeSeconds / raceDetails.eventDistanceKm
  const roundedSeconds = Math.round(averagePaceSecondsPerKm)
  const averagePaceFormatted = `${Math.floor(roundedSeconds / 60)}:${String(roundedSeconds % 60).padStart(2, '0')}/km`
  return {
    id, nameKo, nameOriginal, occupation, country, occupationGroup, ...raceDetails,
    finishTimeSeconds, timingType, averagePaceSecondsPerKm, averagePaceFormatted, verified: true, verifiedAt,
  }
})
