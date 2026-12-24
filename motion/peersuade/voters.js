// Five voters, 16 by 16. The first four are the game's own voter types, redrawn; the fifth is new.
const SK = { K: '#1e1e24', s: '#ffd3ad', d: '#e8a67c', w: '#ffffff', m: '#a8503f' }
const VOTERS = [
  { eyes: 7, pal: { ...SK, h: '#8a6a58', H: '#6b4f41', c: '#34495e', C: '#22313f', t: '#ff4c4c' }, art: [
    '................', '....KKKKKKKK....', '...KhhhhhhhhK...', '..KhhhhhhhhhhK..', '..KhhssssssshK..', '..KhssssssssHK..', '..KsKKssssKKsK..', '..KsswKsswKssK..',
    '..KssssddssssK..', '..KssmmmmmmssK..', '...KssssssssK...', '....KKddddKK....', '..KKcwwttwwcKK..', '.KccccwttwccccK.', 'KcccccCttCcccccK', 'KcccccCttCcccccK'] },
  { eyes: 6, pal: { ...SK, o: '#ff9800', O: '#d97300', g: '#5b4bd6', h: '#7a4a26', c: '#5fae3a', C: '#43832a' }, art: [
    '....KKKKKKKK....', '...KoooooooOK...', '..KooooooooOOK..', '..KOOOOOOOOOOK..', '..KssssssssssK..', '..KggggssggggK..', '..KgwKggggwKgK..', '..KggggssggggK..',
    '..KssssddssssK..', '..KhhhmmmmhhhK..', '..KhhhhhhhhhhK..', '...KhhhhhhhhK...', '..KKchhhhhhcKK..', '.KcccccccccccCK.', 'KccCccccccccCccK', 'KccCccccccccCccK'] },
  { eyes: 7, pal: { ...SK, h: '#c9c6d6', H: '#9d99b3', r: '#e0315f', y: '#ffd500', c: '#5cc8f5', C: '#3298c9' }, art: [
    '....KKKKKKKK....', '..KKhhhhhhhhKK..', '.KhhhhhhhhhhhhK.', '.KhhhhhhhhhhhHK.', '.KhhhssssssshHK.', '.KhhssssssssHHK.', '.KhsKKssssKKsHK.', '.KhsswKssKwssHK.',
    '.KhssssddssssHK.', '.KhyssrrrrssyHK.', '.KhhssssssssHHK.', '.KhhKKddddKKHHK.', '..KKccssssccKK..', '.KccccccccccccK.', 'KccCccccccccCccK', 'KccCccccccccCccK'] },
  { eyes: 8, pal: { ...SK, n: '#4a4a5c', N: '#7b61ff', h: '#6b4f41', c: '#5c6b7a', C: '#2b323b' }, art: [
    '................', '.....KKKKKK.....', '....KnnnnnnK....', '...KnnnnnnnnK...', '..KNNNNNNNNNNK..', '.KKKKKKKKKKKKKK.', '..KhsssssssshK..', '..KsKKKssKKKsK..',
    '..KssKwssKwssK..', '..KssssddssssK..', '..KsssmmmmsssK..', '...KssssssssK...', '..KKCKddddKCKK..', '.KcCwCwCwCwCwcK.', 'KccwCwCwCwCwCccK', 'KcccCwCwCwCwcccK'] },
  { eyes: 7, pal: { ...SK, s: '#a86b45', d: '#824d2e', n: '#3a2a3f', c: '#ff8a3d', C: '#d9651a' }, art: [
    '....KKKKKKKK....', '..KKnnnnnnnnKK..', '.KnnnnnnnnnnnnK.', 'KnnnnnnnnnnnnnnK', 'KnnnssssssssnnnK', 'KnnssssssssssnnK', 'KnnsKKssssKKsnnK', 'KnnsswKssKwssnnK',
    'KnnssssddssssnnK', '.KnsswwwwwwssnK.', '.KnnssssssssnnK.', '..KKKKddddKKKK..', '..KKccssssccKK..', '.KccccccccccccK.', 'KccCccccccccCccK', 'KccCccccccccCccK'] },
]
